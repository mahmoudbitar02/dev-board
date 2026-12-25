import { Spokes } from "../loading-ui/spokes";

type LoadingProps = { text?: string; overlay?: boolean };

function Loading({ text = "Loading...", overlay = false }: LoadingProps) {
  if (overlay) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/30">
        <p className="rounded-lg bg-white px-8 py-4 text-xl">
          {text}
          <Spokes />
        </p>
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/30">
      <p className="rounded-lg bg-white px-8 py-4 text-md">
        {text}
        <Spokes />
      </p>
    </div>
  );
}

export default Loading;
