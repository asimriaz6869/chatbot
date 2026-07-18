import { PageHeader, KPICard } from "@/components/ui-shared";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { MessageSquare, Mic, Users, Flag, Image } from "lucide-react";

const messagesData = [
  { day: "Mon", messages: 42100, voice: 1200 },
  { day: "Tue", messages: 45200, voice: 1350 },
  { day: "Wed", messages: 38900, voice: 980 },
  { day: "Thu", messages: 51000, voice: 1500 },
  { day: "Fri", messages: 48291, voice: 1432 },
  { day: "Sat", messages: 35000, voice: 890 },
  { day: "Sun", messages: 29000, voice: 720 },
];

const usersData = [
  { day: "Mon", active: 2400 },
  { day: "Tue", active: 2650 },
  { day: "Wed", active: 2200 },
  { day: "Thu", active: 2900 },
  { day: "Fri", active: 2847 },
  { day: "Sat", active: 1800 },
  { day: "Sun", active: 1500 },
];

const reportsData = [
  { day: "Mon", reports: 15, blocked: 3 },
  { day: "Tue", reports: 22, blocked: 5 },
  { day: "Wed", reports: 18, blocked: 2 },
  { day: "Thu", reports: 30, blocked: 8 },
  { day: "Fri", reports: 23, blocked: 4 },
  { day: "Sat", reports: 12, blocked: 1 },
  { day: "Sun", reports: 8, blocked: 0 },
];

const mediaData = [
  { day: "Mon", images: 320, videos: 45, documents: 89 },
  { day: "Tue", images: 410, videos: 62, documents: 95 },
  { day: "Wed", images: 280, videos: 38, documents: 72 },
  { day: "Thu", images: 520, videos: 78, documents: 110 },
  { day: "Fri", images: 450, videos: 55, documents: 98 },
  { day: "Sat", images: 200, videos: 25, documents: 45 },
  { day: "Sun", images: 150, videos: 18, documents: 32 },
];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid hsl(220, 14%, 90%)",
  boxShadow: "0 4px 12px -2px rgba(0,0,0,0.06), 0 12px 36px -8px rgba(0,0,0,0.08)",
  fontSize: 12,
  fontFamily: "Inter, sans-serif",
  fontWeight: 500,
  padding: "8px 12px",
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass-card p-6">
      <h3 className="text-sm font-bold mb-6">{title}</h3>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <div className="animate-fade-in space-y-8">
      <PageHeader title="Analytics" description="Chat system trends and insights" />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
        <KPICard title="Total Messages" value="289,482" change="+12% this week" changeType="up" icon={<MessageSquare className="h-4.5 w-4.5" />} />
        <KPICard title="Voice Messages" value="8,072" change="-3% this week" changeType="down" icon={<Mic className="h-4.5 w-4.5" />} />
        <KPICard title="Peak Users" value="3,241" change="Thursday" changeType="neutral" icon={<Users className="h-4.5 w-4.5" />} />
        <KPICard title="Reports Filed" value="128" change="+18% this week" changeType="down" icon={<Flag className="h-4.5 w-4.5" />} />
        <KPICard title="Media Shared" value="4,182" change="+22% this week" changeType="up" icon={<Image className="h-4.5 w-4.5" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard title="Messages per Day">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={messagesData}>
              <defs>
                <linearGradient id="msgGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 93%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="messages" stroke="hsl(220, 72%, 50%)" fill="url(#msgGradient)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Voice Messages per Day">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={messagesData}>
              <defs>
                <linearGradient id="voiceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 93%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="voice" stroke="hsl(152, 60%, 40%)" fill="url(#voiceGradient)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Active Users">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={usersData}>
              <defs>
                <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 93%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="active" stroke="hsl(220, 72%, 50%)" fill="url(#usersGradient)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Reports & Blocked Users">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={reportsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 93%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="reports" stroke="hsl(38, 92%, 50%)" strokeWidth={2.5} dot={{ fill: "hsl(38, 92%, 50%)", r: 3.5, strokeWidth: 0 }} />
              <Line type="monotone" dataKey="blocked" stroke="hsl(0, 72%, 51%)" strokeWidth={2.5} dot={{ fill: "hsl(0, 72%, 51%)", r: 3.5, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Media Usage">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={mediaData}>
              <defs>
                <linearGradient id="imgGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="hsl(220, 72%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 93%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 8%, 50%)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="images" stroke="hsl(220, 72%, 50%)" fill="url(#imgGradient)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="videos" stroke="hsl(152, 60%, 40%)" fill="transparent" strokeWidth={2.5} />
              <Area type="monotone" dataKey="documents" stroke="hsl(38, 92%, 50%)" fill="transparent" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
