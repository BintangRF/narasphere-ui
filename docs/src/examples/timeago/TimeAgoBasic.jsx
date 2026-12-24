import { TimeAgo } from "narasphere-ui";

const minute = 60 * 1000;
const hour = 60 * minute;
const day = 24 * hour;

export default function TimeAgoBasic() {
  const now = Date.now();
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
      <li>
        Order placed <TimeAgo value={now - 5 * minute} />
      </li>
      <li>
        Payment received <TimeAgo value={now - 3 * hour} />
      </li>
      <li>
        Shipped <TimeAgo value={now - day} />
      </li>
      <li>
        Delivery <TimeAgo value={now + 2 * day} />
      </li>
    </ul>
  );
}
