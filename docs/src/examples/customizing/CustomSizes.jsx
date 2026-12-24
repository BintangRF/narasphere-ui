import {
  Avatar,
  Button,
  Checkbox,
  Input,
  Progress,
  Rating,
  Slider,
  Switch,
} from "narasphere-ui";

// A component has one size, set inside it. To change one, put classes in className.
export default function CustomSizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button className="h-8 px-3 text-xs">Shorter</Button>
        <Button>Default</Button>
        <Button className="h-12 px-8 text-base">Taller</Button>
        <Avatar name="Ada Lovelace" className="size-14 text-xl" />
      </div>

      <Input
        label="Shorter"
        placeholder="h-8 text-xs"
        className="h-8 text-xs"
      />
      <Input label="Default" placeholder="Default height" />
      <Input
        label="Taller, bigger text"
        placeholder="h-14 text-lg"
        className="h-14 text-lg"
      />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Checkbox label="size-6" defaultChecked className="size-6" />
        <Switch label="h-8 w-14" defaultChecked className="h-8 w-14" />
      </div>

      <Slider label="Thicker bar (h-3)" defaultValue={40} className="h-3" />
      <Progress label="Thicker bar (h-4)" value={60} className="h-4" />
      <Rating
        label="Bigger stars (text-4xl)"
        defaultValue={3}
        className="text-4xl"
      />
    </div>
  );
}
