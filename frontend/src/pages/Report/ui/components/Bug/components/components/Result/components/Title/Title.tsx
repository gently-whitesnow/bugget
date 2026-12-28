import { CircleSmall } from "lucide-react";

type Props = {
  text: string;
  color: string;
};

const Title = ({ text, color }: Props) => {
  return (
    // Не сжимается: подсказка рядом появляется в правке, и перенос заголовка сдвигал бы
    // поля прямо под курсором — клик по чекбоксу попадал бы мимо.
    <span className="inline-flex shrink-0 items-center">
      <CircleSmall size={20} color={color} fill={color} /> {text}
    </span>
  );
};

export default Title;
