import { DatePicker, LabelsProvider, Pagination } from "narasphere-ui";

// Keep the object outside the component, so it is the same on every render.
const indonesian = {
  Pagination: {
    pageSizeLabel: "Baris per halaman",
    getSummary: ({ from, to, total }) => `${from} sampai ${to} dari ${total}`,
    previousLabel: "Halaman sebelumnya",
    nextLabel: "Halaman berikutnya",
  },
  DatePicker: { placeholder: "Pilih tanggal" },
};

export default function LanguageBasic() {
  return (
    <LabelsProvider labels={indonesian} locale="id-ID">
      <div className="flex w-full max-w-xl flex-col gap-4">
        <DatePicker />
        <Pagination total={47} pageSizes={[10, 25, 50]} showSummary />
      </div>
    </LabelsProvider>
  );
}
