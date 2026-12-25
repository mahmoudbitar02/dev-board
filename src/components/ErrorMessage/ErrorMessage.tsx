import { Button } from "@/components/ui/button";

type ErrorMessageProps = { message: string; onRetry?: () => void };

function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="text-red-500 text-center mt-15 text-3xl">
      <div>{message}</div>
      {onRetry && (
        <Button className="mt-5 hover:cursor-pointer" variant="outline" onClick={onRetry}>
          Erneut versuchen
        </Button>
      )}
    </div>
  );
}

export default ErrorMessage;
