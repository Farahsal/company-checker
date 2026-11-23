type Props = {
    on: boolean;
    onChange: (on: boolean) => void;
    label: string; // read out by screen readers
  };
  
  export function Toggle({ on, onChange, label }: Props) {
    return (
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`flex h-6.5 w-11 shrink-0 items-center rounded-full p-0.75 transition-colors ${
          on ? "bg-[#4F46E5]" : "bg-[#D1D5DB]"
        }`}
      >
        <span
          className={`size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4.5" : ""}`}
        />
      </button>
    );
  }