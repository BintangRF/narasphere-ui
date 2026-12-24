import Code from "../components/Code";

// Pages of the charts. Same page as the other components
// (pages/ComponentDoc.jsx).

const colors = (
  <p>
    <strong>Colors.</strong> A chart with one series uses{" "}
    <Code>--ui-primary</Code>, so the <Code>color</Code> prop changes it. Two
    series or more use <Code>--ui-chart-1</Code> to <Code>--ui-chart-8</Code> in
    that order, one for each series for good (a series keeps its color when
    others come and go, and a ninth is never made up). The eight are checked for
    color blindness in the light and dark theme; to use your own, set the
    variables in your CSS or give a series its own <Code>color</Code>.
  </p>
);

export const chartDocs = [
  {
    section: "Charts",
    slug: "sparkline",
    title: "Sparkline",
    description:
      "A tiny chart with no axes, for a trend in a table cell or next to a number.",
    hero: "chart/SparklineBasic",
    usage: `<Sparkline data={[12, 14, 13, 18, 22]} label="Revenue by month" />`,
    notes: (
      <>
        <p>
          It is a picture with a text. <Code>label</Code> names it; without one
          it reads out where the numbers start and end and their lowest and
          highest. Put the exact figures next to it, as the sparkline only shows
          the shape.
        </p>
        <p>
          <Code>Stat</Code> has a <Code>chart</Code> prop for it.
        </p>
      </>
    ),
    props: [
      {
        name: "data",
        type: "(number | null)[]",
        description: "The values. Something that is not a number is a gap.",
      },
      {
        name: "type",
        type: `"line" | "area" | "bar"`,
        default: `"line"`,
        description:
          "line, the line with a soft wash under it, or bars (which start at 0).",
      },
      {
        name: "min, max",
        type: "number",
        description: "The range. The data's own by default.",
      },
      {
        name: "endDot",
        type: "boolean",
        default: "true",
        description: "The dot on the last value of a line or area.",
      },
      {
        name: "label",
        type: "string",
        description: "The text that names the chart for screen readers.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language of the numbers in the default label.",
      },
      {
        name: "color",
        type: "CSS color",
        description: "Replaces the brand color for this chart.",
      },
    ],
  },
  {
    section: "Charts",
    slug: "bar-chart",
    title: "BarChart",
    description:
      "Bars to compare amounts: one series or several, side by side or stacked, as columns or rows.",
    hero: "chart/BarChartBasic",
    usage: `<BarChart label="Sales by month" data={[{ label: "Jan", value: 1200 }, { label: "Feb", value: 1900 }]} />`,
    examples: [
      {
        title: "Several series",
        description:
          "Give series and one field for each in the items. Side by side, stacked, as columns or as rows.",
        example: "chart/BarChartSeries",
      },
    ],
    notes: (
      <>
        <p>
          <strong>Meant to be read.</strong> Clean ticks on one axis (never
          two), a hairline grid, a legend from two series, and a tooltip with
          every series of the bar you point at or focus. The bars are one tab
          stop and the arrow keys move between them. A hidden table lists every
          value, for screen readers. Values are not written on the bars unless
          you set <Code>showValues</Code>, which suits a few bars.
        </p>
        <p>
          Bars start at 0, and a value below 0 is drawn as 0. For columns the
          height of the plot is <Code>className</Code> (<Code>h-72</Code>); for
          rows it follows the number of rows.
        </p>
        {colors}
      </>
    ),
    props: [
      {
        name: "data",
        type: "{ label, value }[]",
        description:
          "One item for each bar group. With series, the fields are named after their keys.",
      },
      {
        name: "series",
        type: "{ key, name, color? }[]",
        description:
          "Two or more series, up to 8. Left out: one series, value.",
      },
      {
        name: "orientation",
        type: `"vertical" | "horizontal"`,
        default: `"vertical"`,
        description: "Columns, or rows (good for long names and rankings).",
      },
      {
        name: "stacked",
        type: "boolean",
        default: "false",
        description: "Put the series of a group on top of each other.",
      },
      {
        name: "target",
        type: "number",
        description: "Draws a dashed reference line at this value.",
      },
      {
        name: "targetLabel",
        type: "string",
        description: "The name written on the line, with its number.",
      },
      {
        name: "showValues",
        type: "boolean",
        default: "false",
        description: "Writes the value at the end of each bar.",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description:
          "How a number is written in the tooltip, the labels and the hidden table.",
      },
      {
        name: "label",
        type: "string",
        description: "The name of the chart, for screen readers.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language of the numbers.",
      },
      {
        name: "color",
        type: "CSS color",
        description: "Replaces the brand color (a chart with one series).",
      },
    ],
  },
  {
    section: "Charts",
    slug: "donut-chart",
    title: "DonutChart",
    description: "How a whole splits into a few parts, with a legend.",
    hero: "chart/DonutChartBasic",
    usage: `<DonutChart label="Orders by channel" data={[{ label: "Direct", value: 420 }, { label: "Partners", value: 90 }]} />`,
    notes: (
      <>
        <p>
          Use it for a few parts that clearly differ. To compare close values or
          many parts, use <a href="#/components/bar-chart">BarChart</a>: lengths
          are easier to compare than angles. Order the list from the largest;
          past <Code>maxSegments</Code> the smallest at the end are folded into
          one &quot;Other&quot;.
        </p>
        <p>
          Pointing at a part (or its row in the legend) shows it in the middle;
          the arrow keys move between the parts. <Code>children</Code> is what
          the middle says otherwise, for example a total.
        </p>
        {colors}
      </>
    ),
    props: [
      {
        name: "data",
        type: "{ label, value, color? }[]",
        description: "The parts. A value of 0 or less is left out.",
      },
      {
        name: "maxSegments",
        type: "number",
        default: "6",
        description: "The most parts (2 to 8). The rest are folded into Other.",
      },
      {
        name: "otherLabel",
        type: "string",
        default: `"Other"`,
        description: "The name of the folded part.",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "What the middle of the ring says when nothing is pointed at.",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description: "How a value is written.",
      },
      {
        name: "label",
        type: "string",
        description: "The name of the chart, for screen readers.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language of the numbers.",
      },
      {
        name: "color",
        type: "CSS color",
        description: "Replaces the brand color (a ring with one part).",
      },
    ],
  },
];
