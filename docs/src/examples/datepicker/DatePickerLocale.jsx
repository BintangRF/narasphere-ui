import { DatePicker } from "narasphere-ui";

export default function DatePickerLocale() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <DatePicker
        label="Tanggal lahir"
        locale="id-ID"
        placeholder="Pilih tanggal"
        defaultValue={new Date(1995, 7, 17)}
      />
      <DatePicker
        label="Custom format"
        defaultValue={new Date()}
        format={(d) => d.toLocaleDateString("en-GB")}
        weekStartsOn={0}
      />
    </div>
  );
}
