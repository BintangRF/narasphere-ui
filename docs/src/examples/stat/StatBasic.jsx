import { Stat } from "narasphere-ui";

export default function StatBasic() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Stat
        label="Revenue"
        value="$48,200"
        change="+12.5%"
        hint="vs last month"
      />
      <Stat label="Refunds" value="23" change="-4%" hint="vs last month" />
    </div>
  );
}
