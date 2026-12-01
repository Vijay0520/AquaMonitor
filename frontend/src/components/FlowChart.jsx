import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function FlowChart({ data = [] }) {
  return (
    <div
      className="
        bg-slate-900 border border-slate-800 rounded-xl
        p-4 sm:p-6 mt-8
        transition-all duration-300
        hover:border-cyan-500/50
        hover:shadow-xl hover:shadow-cyan-500/5
      "
    >

      {/* Chart Heading */}
      <h2 className="text-white text-lg sm:text-xl font-semibold mb-5">
        Live Water Flow Monitoring
      </h2>

      {/* Responsive Chart */}
      <div className="w-full h-[250px] sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">

          <LineChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -15,
              bottom: 5
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              tick={{ fontSize: 11 }}
              tickMargin={8}
              minTickGap={20}
            />

            <YAxis
              stroke="#94a3b8"
              tick={{ fontSize: 11 }}
              width={45}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#ffffff"
              }}
              labelStyle={{ color: "#22d3ee" }}
            />

            <Line
              type="monotone"
              dataKey="flow"
              stroke="#22d3ee"
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 6,
                fill: "#22d3ee",
                stroke: "#0f172a",
                strokeWidth: 2
              }}
              isAnimationActive={true}
            />

          </LineChart>

        </ResponsiveContainer>
      </div>

      {/* Chart Description */}
      <p className="text-slate-500 text-xs sm:text-sm mt-3">
        Real-time water flow rate (L/min)
      </p>

    </div>
  );
}

export default FlowChart;