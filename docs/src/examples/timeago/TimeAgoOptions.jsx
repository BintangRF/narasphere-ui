import { TimeAgo } from "narasphere-ui";

const date = new Date(Date.now() - 26 * 60 * 60 * 1000);

export default function TimeAgoOptions() {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
      <li>
        Automatic: <TimeAgo value={date} />
      </li>
      <li>
        numeric="always": <TimeAgo value={date} numeric="always" />
      </li>
      <li>
        length="short": <TimeAgo value={date} length="short" />
      </li>
      <li>
        Indonesian: <TimeAgo value={date} locale="id" />
      </li>
    </ul>
  );
}
