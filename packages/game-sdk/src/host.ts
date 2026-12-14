import {
  CHANNEL,
  PROTOCOL_VERSION,
  validateGameMessage,
  type GameEventMap,
  type GameEventType,
  type HostCommandMap,
  type HostCommandType,
} from './protocol';

export interface HostOptions {
  gameId: string;
  /** Oyunun yüklendiği iframe penceresi; yalnız bu kaynaktan gelen mesajlar kabul edilir. */
  target: () => Window | null;
  /** Beklenen köken (PWA ile aynı köken). */
  origin: string;
  /** Mesajları dinlemek için pencere (test için enjekte edilebilir). */
  listenOn?: Window;
  onReject?: (reason: string) => void;
}

type Handler<K extends GameEventType> = (payload: GameEventMap[K]) => void;

/**
 * Kabuk tarafı köprü. Köken, kaynak pencere, şema, gameId ve sıra numarası doğrulanır;
 * tekrar gönderilen (aynı veya küçük seq) mesajlar bir kez işlenir (idempotent).
 */
export class GameHost {
  private seqOut = 0;
  private lastSeqIn = -1;
  private handlers: { [K in GameEventType]?: Handler<K>[] } = {};
  private readonly listener: (e: MessageEvent) => void;
  private readonly win: Window;

  constructor(private readonly opts: HostOptions) {
    this.win = opts.listenOn ?? window;
    this.listener = (e) => this.receive(e);
    this.win.addEventListener('message', this.listener);
  }

  on<K extends GameEventType>(type: K, fn: Handler<K>): () => void {
    const list = (this.handlers[type] ??= []) as Handler<K>[];
    list.push(fn);
    return () => {
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    };
  }

  send<K extends HostCommandType>(type: K, payload: HostCommandMap[K]): boolean {
    const t = this.opts.target();
    if (!t) return false;
    t.postMessage(
      { channel: CHANNEL, v: PROTOCOL_VERSION, gameId: this.opts.gameId, seq: this.seqOut++, type, payload },
      this.opts.origin,
    );
    return true;
  }

  dispose(): void {
    this.win.removeEventListener('message', this.listener);
    this.handlers = {};
  }

  /** Test ve kabuk için açık: bir MessageEvent'i doğrulayıp işler. */
  receive(e: Pick<MessageEvent, 'origin' | 'source' | 'data'>): boolean {
    const reject = (r: string) => {
      this.opts.onReject?.(r);
      return false;
    };
    if (e.origin !== this.opts.origin) return reject('köken reddedildi');
    if (e.source !== this.opts.target()) return reject('kaynak pencere reddedildi');
    const v = validateGameMessage(e.data);
    if (!v.ok) return reject(`şema: ${v.error}`);
    const msg = v.value;
    if (msg.gameId !== this.opts.gameId) return reject('gameId uyumsuz');
    if (msg.seq <= this.lastSeqIn) return reject('tekrar/eski mesaj');
    this.lastSeqIn = msg.seq;
    const list = this.handlers[msg.type] as Handler<typeof msg.type>[] | undefined;
    list?.forEach((fn) => fn(msg.payload as never));
    return true;
  }
}
