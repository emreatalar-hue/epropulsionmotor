// Tip kontrolü için gevşek React tanımı (çevrimdışı ortam; gerçek kontrol @types/react ile next build sırasında yapılır)
declare module 'react' {
  export type ReactNode = string | number | boolean | null | undefined | ReactElement | ReactNode[] | Iterable<ReactNode>;
  export interface ReactElement { type: unknown; props: unknown; key: string | null }
  export type CSSProperties = { [k: string]: string | number | undefined };
  export type Dispatch<A> = (a: A) => void;
  export type SetStateAction<S> = S | ((prev: S) => S);
  export function useState<S>(init: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
  export function createElement<P>(type: (p: P) => ReactNode, props: P): ReactElement;
  export function useEffect(fn: () => void | (() => void), deps?: unknown[]): void;
  export interface ChangeEvent<T> { target: T & { value: string } }
  export interface SyntheticEvent<T = Element> { currentTarget: T; target: EventTarget | null; stopPropagation(): void; preventDefault(): void }
  export interface TouchEvent<T = Element> extends SyntheticEvent<T> { touches: TouchList; changedTouches: TouchList }
  export interface KeyboardEvent<T = Element> extends SyntheticEvent<T> { key: string; shiftKey: boolean; nativeEvent: { isComposing: boolean } }
  export interface MouseEvent<T = Element> extends SyntheticEvent<T> { clientX: number; clientY: number }
  export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
  export interface RefObject<T> { current: T }
  export function useRef<T>(init: T): RefObject<T>;
  export function useRef<T>(init: T | null): RefObject<T | null>;
  export function useCallback<T>(fn: T, deps: unknown[]): T;
  export function useMemo<T>(fn: () => T, deps: unknown[]): T;
  export function useId(): string;
  export type ComponentType<P = Record<string, unknown>> = (props: P) => ReactElement | null;
  export const Fragment: unknown;
  export interface DOMAttributes<T> { children?: ReactNode; onClick?: (e: { currentTarget: T; target: EventTarget | null }) => void; onChange?: (e: { target: T & { value: string } }) => void; onError?: () => void; dangerouslySetInnerHTML?: { __html: string } }
  export interface HTMLAttributes<T> extends DOMAttributes<T> { className?: string; id?: string; style?: CSSProperties; role?: string; title?: string; tabIndex?: number; hidden?: boolean; [k: `aria-${string}`]: unknown; [k: `data-${string}`]: unknown }
  export interface AnchorHTMLAttributes<T> extends HTMLAttributes<T> { href?: string; target?: string; rel?: string }
  export interface ImgHTMLAttributes<T> extends HTMLAttributes<T> { src?: string; alt?: string; width?: number | string; height?: number | string; loading?: 'lazy' | 'eager'; decoding?: string; sizes?: string }
  export interface SVGProps<T> extends HTMLAttributes<T> { [k: string]: unknown }
}
declare module 'react/jsx-runtime' { export const jsx: unknown; export const jsxs: unknown; export const Fragment: unknown }
declare module 'react-dom/client' { export function hydrateRoot(...a: unknown[]): unknown }
declare module 'react-dom/server' { export function renderToString(e: unknown): string }
declare namespace JSX {
  type Element = import('react').ReactElement;
  interface ElementChildrenAttribute { children: {} }
  interface IntrinsicAttributes { key?: string | number }
  interface IntrinsicElements { [tag: string]: { [k: string]: unknown } }
}

declare module '*.css';
