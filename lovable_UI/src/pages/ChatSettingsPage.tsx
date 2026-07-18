import { useState } from "react";
import { PageHeader, PremiumButton, SectionCard } from "@/components/ui-shared";
import { Save } from "lucide-react";
import { toast } from "sonner";

interface SettingToggle {
  label: string;
  description: string;
  key: string;
}

const toggleSettings: SettingToggle[] = [
  { label: "Text Messages", description: "Allow users to send text messages", key: "text" },
  { label: "Voice Messages", description: "Allow users to send voice messages", key: "voice" },
  { label: "Image Sharing", description: "Allow users to share images", key: "images" },
  { label: "Video Sharing", description: "Allow users to share videos", key: "videos" },
  { label: "Spam Protection", description: "Auto-detect and filter spam messages", key: "spam" },
  { label: "User Reporting", description: "Allow users to report other users", key: "reporting" },
  { label: "Auto-Moderation", description: "Automatically flag suspicious content", key: "automod" },
  { label: "Read Receipts", description: "Show message read status", key: "receipts" },
];

export default function ChatSettingsPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    text: true, voice: true, images: true, videos: true, spam: true, reporting: true, automod: true, receipts: false,
  });
  const [maxVoiceDuration, setMaxVoiceDuration] = useState("120");
  const [maxFileSize, setMaxFileSize] = useState("10");
  const [rateLimit, setRateLimit] = useState("30");

  const handleSave = () => {
    toast.success("Settings saved successfully");
  };

  return (
    <div className="animate-fade-in max-w-2xl space-y-8">
      <PageHeader
        title="Chat Settings"
        description="Configure chat system behavior"
        actions={
          <PremiumButton variant="primary" size="md" icon={<Save className="h-4 w-4" />} onClick={handleSave}>
            Save Changes
          </PremiumButton>
        }
      />

      {/* Toggles */}
      <SectionCard title="Feature Toggles">
        <div className="divide-y">
          {toggleSettings.map((s) => (
            <div key={s.key} className="px-6 py-5 flex items-center justify-between hover:bg-secondary/30 transition-all">
              <div>
                <div className="text-sm font-semibold">{s.label}</div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">{s.description}</div>
              </div>
              <button
                onClick={() => setToggles((t) => ({ ...t, [s.key]: !t[s.key] }))}
                className={`h-[22px] w-[42px] rounded-full transition-all duration-200 relative ${toggles[s.key] ? "bg-primary" : "bg-border"}`}
              >
                <div className={`h-[18px] w-[18px] rounded-full bg-card absolute top-[2px] transition-transform duration-200 shadow-sm ${toggles[s.key] ? "translate-x-5" : "translate-x-[2px]"}`} />
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Number settings */}
      <SectionCard title="Limits & Thresholds">
        <div className="divide-y">
          {[
            { label: "Max Voice Duration", desc: "Maximum length for voice messages (seconds)", value: maxVoiceDuration, onChange: setMaxVoiceDuration },
            { label: "Max File Size", desc: "Maximum upload size in MB", value: maxFileSize, onChange: setMaxFileSize },
            { label: "Rate Limit", desc: "Max messages per minute per user", value: rateLimit, onChange: setRateLimit },
          ].map((s) => (
            <div key={s.label} className="px-6 py-5 flex items-center justify-between hover:bg-secondary/30 transition-all">
              <div>
                <div className="text-sm font-semibold">{s.label}</div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">{s.desc}</div>
              </div>
              <input
                type="number"
                value={s.value}
                onChange={(e) => s.onChange(e.target.value)}
                className="w-24 h-10 rounded-xl border bg-card px-3.5 text-sm font-semibold text-right outline-none ring-ring focus:ring-2 focus:border-primary/30 transition-all"
              />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
