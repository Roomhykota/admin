interface HeadingProps {
  title: string;
  description: string;
}

export const Heading: React.FC<HeadingProps> = ({ title, description }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-normal md:text-3xl">
        {title}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
};

export const TableHeading: React.FC<HeadingProps> = ({
  title,
  description
}) => {
  // You have total of 4 Users
  const splitDescription = description.split(' ');

  return (
    <div>
      <h2 className="text-lg font-bold tracking-normal">{title}</h2>
      <p className="max-w-sm text-sm tracking-wide text-muted-foreground">
        {splitDescription.map((word, index) =>
          /^\d+$/.test(word) ? ( // Check if the word is a number
            <span key={index} className="text-foreground">
              {word}{' '}
            </span>
          ) : (
            <span key={index}>{word} </span>
          )
        )}
      </p>
    </div>
  );
};
