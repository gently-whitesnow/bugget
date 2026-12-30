import "./DelayedLoader.css";

type Props = {
  /** Что загружается — слышит только скринридер. */
  label: string;
};

/** Индикатор загрузки области страницы: появляется, только если ждать приходится заметно. */
export const DelayedLoader = ({ label }: Props) => (
  <div role="status" className="flex justify-center py-16">
    <div className="delayed-loader flex">
      <span className="loading loading-spinner loading-lg" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  </div>
);
