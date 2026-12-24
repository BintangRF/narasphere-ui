// narasphere-ui/form: form components built on React Hook Form.
// Requires `react-hook-form` (optional peer dependency).
// The plain inputs from "narasphere-ui" stay independent of any form library.
import {
  createFormField,
  Form as FormBase,
  FormField as FormFieldBase,
  FormReset as FormResetBase,
  FormRootError as FormRootErrorBase,
  FormSubmit as FormSubmitBase,
} from "./Form";
import { withErrorBoundary } from "../components/ErrorBoundary/ErrorBoundary";

import Input from "../components/Input";
import PasswordInput from "../components/PasswordInput";
import Textarea from "../components/Textarea";
import NumberInput from "../components/NumberInput";
import CurrencyInput from "../components/CurrencyInput";
import SearchInput from "../components/SearchInput";
import Select from "../components/Select";
import SelectDropdown from "../components/SelectDropdown";
import SearchSelect from "../components/SearchSelect";
import MultiSelect from "../components/MultiSelect";
import TreeSelect from "../components/TreeSelect";
import Checkbox from "../components/Checkbox";
import CheckboxGroup from "../components/CheckboxGroup";
import RadioGroup from "../components/RadioGroup";
import Switch from "../components/Switch";
import SegmentedControl from "../components/SegmentedControl";
import Rating from "../components/Rating";
import DatePicker from "../components/DatePicker";
import DateRangePicker from "../components/DateRangePicker";
import TimePicker from "../components/TimePicker";
import FileUpload from "../components/FileUpload";
import TagInput from "../components/TagInput";
import OTPInput from "../components/OTPInput";
import Slider from "../components/Slider";
import RangeSlider from "../components/RangeSlider";
import PhoneInput from "../components/PhoneInput";

const field = (Component, name, options) =>
  withErrorBoundary(createFormField(Component, name, options), name);
const native = { binding: "register" };

// ---- Form building blocks ----
export const Form = /* @__PURE__ */ withErrorBoundary(FormBase, "Form");
export const FormField = /* @__PURE__ */ withErrorBoundary(
  FormFieldBase,
  "FormField",
);
export const FormSubmit = /* @__PURE__ */ withErrorBoundary(
  FormSubmitBase,
  "FormSubmit",
);
export const FormReset = /* @__PURE__ */ withErrorBoundary(
  FormResetBase,
  "FormReset",
);
export const FormRootError = /* @__PURE__ */ withErrorBoundary(
  FormRootErrorBase,
  "FormRootError",
);

// ---- One form field per input ----
// Text inputs
export const FormInput = /* @__PURE__ */ field(Input, "FormInput", native);
export const FormPasswordInput = /* @__PURE__ */ field(
  PasswordInput,
  "FormPasswordInput",
  native,
);
export const FormTextarea = /* @__PURE__ */ field(
  Textarea,
  "FormTextarea",
  native,
);
export const FormNumberInput = /* @__PURE__ */ field(
  NumberInput,
  "FormNumberInput",
);
export const FormCurrencyInput = /* @__PURE__ */ field(
  CurrencyInput,
  "FormCurrencyInput",
);
export const FormSearchInput = /* @__PURE__ */ field(
  SearchInput,
  "FormSearchInput",
  native,
);
// Selection
export const FormSelect = /* @__PURE__ */ field(Select, "FormSelect", native);
export const FormSelectDropdown = /* @__PURE__ */ field(
  SelectDropdown,
  "FormSelectDropdown",
);
export const FormSearchSelect = /* @__PURE__ */ field(
  SearchSelect,
  "FormSearchSelect",
);
export const FormMultiSelect = /* @__PURE__ */ field(
  MultiSelect,
  "FormMultiSelect",
);
export const FormTreeSelect = /* @__PURE__ */ field(
  TreeSelect,
  "FormTreeSelect",
);
export const FormCheckbox = /* @__PURE__ */ field(
  Checkbox,
  "FormCheckbox",
  native,
);
export const FormCheckboxGroup = /* @__PURE__ */ field(
  CheckboxGroup,
  "FormCheckboxGroup",
);
export const FormRadioGroup = /* @__PURE__ */ field(
  RadioGroup,
  "FormRadioGroup",
);
export const FormSwitch = /* @__PURE__ */ field(Switch, "FormSwitch", native);
export const FormSegmentedControl = /* @__PURE__ */ field(
  SegmentedControl,
  "FormSegmentedControl",
);
export const FormRating = /* @__PURE__ */ field(Rating, "FormRating");
// Date & time
export const FormDatePicker = /* @__PURE__ */ field(
  DatePicker,
  "FormDatePicker",
);
export const FormDateRangePicker = /* @__PURE__ */ field(
  DateRangePicker,
  "FormDateRangePicker",
);
export const FormTimePicker = /* @__PURE__ */ field(
  TimePicker,
  "FormTimePicker",
);
// Advanced
export const FormFileUpload = /* @__PURE__ */ field(
  FileUpload,
  "FormFileUpload",
);
export const FormTagInput = /* @__PURE__ */ field(TagInput, "FormTagInput");
export const FormOTPInput = /* @__PURE__ */ field(OTPInput, "FormOTPInput");
export const FormSlider = /* @__PURE__ */ field(Slider, "FormSlider");
export const FormRangeSlider = /* @__PURE__ */ field(
  RangeSlider,
  "FormRangeSlider",
);
export const FormPhoneInput = /* @__PURE__ */ field(
  PhoneInput,
  "FormPhoneInput",
);

// ---- Helpers ----
export { createFormField } from "./Form";
export { schemaResolver, zodResolver } from "./zodResolver";
// Re-exported for convenience inside <Form> children.
export { useFormContext, useWatch, useFieldArray } from "react-hook-form";
