import { lazy, useState, type ComponentType } from "react";

type Loader<P> = () => Promise<{ default: ComponentType<P> }>;

/**
 * `React.lazy`, который можно подгрузить заранее. Обычный `lazy` показывает заглушку даже
 * для готового чанка, и React держит её до 300 мс; здесь загруженный компонент рисуется
 * сразу.
 */
export const lazyWithPreload = <P extends object>(load: Loader<P>) => {
  let loaded: ComponentType<P> | null = null;

  const preload = async () => {
    const module = await load();
    loaded = module.default;
    return module;
  };

  const Lazy = lazy(preload) as unknown as ComponentType<P>;

  const Preloadable = (props: P) => {
    // Выбор фиксируется на монтировании: смена типа пересоздаёт поле и теряет текст.
    const [Component] = useState<ComponentType<P>>(() => loaded ?? Lazy);
    return <Component {...props} />;
  };

  return Object.assign(Preloadable, { preload });
};
