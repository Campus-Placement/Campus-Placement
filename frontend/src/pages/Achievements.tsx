import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Heart,
  MessageCircle,
  Plus,
  Send,
  Trophy,
  Briefcase,
  Award,
  Target,
  FolderOpen,
  ChevronDown,
  ChevronUp,
  User as UserIcon,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  getAchievementFeed,
  createAchievement,
  toggleAchievementLike,
  addAchievementComment,
} from "@/api/api";

// ==================== BACKGROUND & PARTICLES ====================
const BACKGROUND_IMAGE_URL = "/profile.jpg";

function Background() {
  return (
    <>
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
      />
      <div className="fixed inset-0 z-[-1] bg-black/40" />
    </>
  );
}

function Particles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `rgba(156,163,175,${Math.random() * 0.5 + 0.2})`,
            animation: `float ${Math.random() * 8 + 6}s infinite ease-in-out`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes float { 
          0% { transform: translateY(0px) translateX(0px); opacity: 0; } 
          50% { opacity: 1; } 
          100% { transform: translateY(-100px) translateX(50px); opacity: 0; } 
        }
      `}</style>
    </div>
  );
}

const LoadingSpinner = () => (
    <div className="py-20 relative flex flex-col items-center justify-center font-[Poppins]">
        <div className="relative z-10 flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#9ca3af] mb-4 drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]" />
          <p className="text-[#9ca3af] tracking-widest uppercase text-sm font-medium">Loading Feed...</p>
        </div>
    </div>
);

// ==================== SHARED STYLES ====================
const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
const inputClasses = "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-[#9ca3af]";
const glassButtonClasses = "bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.15)] backdrop-blur-md transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] rounded-lg";


// ==================== UTILS ====================
const ACHIEVEMENT_TYPES = [
  { value: "Hackathon", icon: Trophy, color: "text-yellow-400" },
  { value: "Internship", icon: Briefcase, color: "text-blue-400" },
  { value: "Certification", icon: Award, color: "text-green-400" },
  { value: "Placement", icon: Target, color: "text-purple-400" },
  { value: "Project", icon: FolderOpen, color: "text-cyan-400" },
];

function getTypeStyle(type: string) {
  const found = ACHIEVEMENT_TYPES.find((t) => t.value === type);
  return found || ACHIEVEMENT_TYPES[0];
}

function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

// ==================== CREATE ACHIEVEMENT MODAL ====================
function CreateAchievementModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    achievementType: "",
    imageUrl: "",
    tags: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.achievementType) {
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);
    try {
      await createAchievement({
        title: form.title.trim(),
        description: form.description.trim(),
        achievementType: form.achievementType,
        imageUrl: form.imageUrl.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toast.success("Achievement posted!");
      setForm({ title: "", description: "", achievementType: "", imageUrl: "", tags: "" });
      onOpenChange(false);
      onCreated();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${glassCardClasses} border-[rgba(255,255,255,0.1)] max-w-lg max-h-[90vh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2 text-white">
            <Trophy className="h-5 w-5 text-yellow-400" />
            Share Your Achievement
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[#9ca3af]">Achievement Title *</Label>
            <Input
              placeholder="e.g., Won 1st Prize in Hackathon"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className={inputClasses}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[#9ca3af]">Description *</Label>
            <Textarea
              placeholder="Tell your campus about this achievement..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={`${inputClasses} min-h-[100px]`}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[#9ca3af]">Achievement Type *</Label>
            <Select
              value={form.achievementType}
              onValueChange={(v) => setForm((p) => ({ ...p, achievementType: v }))}
            >
              <SelectTrigger className={inputClasses}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700 text-white">
                {ACHIEVEMENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    <span className="flex items-center gap-2">
                      <t.icon className={`h-4 w-4 ${t.color}`} />
                      {t.value}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[#9ca3af]">Image / Certificate URL (optional)</Label>
            <Input
              placeholder="https://example.com/certificate.png"
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[#9ca3af]">Tags (comma-separated, optional)</Label>
            <Input
              placeholder="AI, Web Dev, Cloud..."
              value={form.tags}
              onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
              className={inputClasses}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className={`w-full ${glassButtonClasses}`}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {loading ? "Posting..." : "Post Achievement"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ==================== COMMENT SECTION ====================
function CommentSection({
  comments,
  achievementId,
  onCommentAdded,
}: {
  comments: any[];
  achievementId: string;
  onCommentAdded: () => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      await addAchievementComment(achievementId, text.trim());
      setText("");
      onCommentAdded();
    } catch {
      toast.error("Failed to add comment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.05)] space-y-4">
      {comments.map((c: any, i: number) => (
        <div key={i} className="flex gap-3 text-sm bg-[rgba(255,255,255,0.02)] p-3 rounded-xl border border-[rgba(255,255,255,0.03)]">
          <div className="w-8 h-8 rounded-full bg-[rgba(156,163,175,0.1)] flex items-center justify-center flex-shrink-0">
            <UserIcon className="h-4 w-4 text-[#9ca3af]" />
          </div>
          <div>
            <span className="font-semibold text-white">{c.user?.name || "User"}</span>
            <span className="text-gray-300 ml-2 block sm:inline mt-1 sm:mt-0">{c.text}</span>
          </div>
        </div>
      ))}
      <div className="flex gap-2 pt-2">
        <Input
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          className={inputClasses}
        />
        <Button
          size="icon"
          onClick={handleSubmit}
          disabled={loading || !text.trim()}
          className={`${glassButtonClasses} shrink-0`}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

// ==================== ACHIEVEMENT CARD ====================
function AchievementCard({
  achievement,
  currentUserId,
  onRefresh,
}: {
  achievement: any;
  currentUserId: string;
  onRefresh: () => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [liking, setLiking] = useState(false);

  const isLiked = achievement.likes?.some((id: string) => id === currentUserId);
  const typeStyle = getTypeStyle(achievement.achievementType);
  const TypeIcon = typeStyle.icon;

  const handleLike = async () => {
    setLiking(true);
    try {
      await toggleAchievementLike(achievement._id);
      onRefresh();
    } catch {
      toast.error("Failed to like");
    } finally {
      setLiking(false);
    }
  };

  return (
    <Card className={`${glassCardClasses} hover:bg-[rgba(15,15,15,0.4)] transition-all duration-300`}>
      <CardHeader className="pb-4 border-b border-[rgba(255,255,255,0.05)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center shadow-[0_0_15px_rgba(156,163,175,0.2)]">
              <UserIcon className="h-6 w-6 text-[#9ca3af]" />
            </div>
            <div>
              <p className="font-semibold text-white text-base">
                {achievement.user?.name || "Anonymous Student"}
              </p>
              <p className="text-xs text-[#9ca3af] mt-0.5 tracking-wide">
                {achievement.collegeName} &middot; {timeAgo(achievement.createdAt)}
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`${typeStyle.color} bg-[rgba(255,255,255,0.03)] border-current/30 px-3 py-1 font-medium flex items-center gap-1.5`}
          >
            <TypeIcon className="h-3.5 w-3.5" />
            {achievement.achievementType}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-4">
        <h3 className="text-xl font-bold text-white drop-shadow-sm">{achievement.title}</h3>
        <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
          {achievement.description}
        </p>

        {achievement.imageUrl && (
          <div className="rounded-xl overflow-hidden border border-[rgba(255,255,255,0.05)] mt-4 shadow-[0_0_20px_rgba(0,0,0,0.3)]">
            <img
              src={achievement.imageUrl}
              alt={achievement.title}
              className="w-full max-h-96 object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}

        {achievement.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {achievement.tags.map((tag: string) => (
              <Badge key={tag} className="bg-[rgba(156,163,175,0.1)] hover:bg-[rgba(156,163,175,0.2)] text-gray-300 border border-[rgba(156,163,175,0.2)] px-3 py-1 text-xs transition-colors">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-6 pt-4 border-t border-[rgba(255,255,255,0.05)] mt-6">
          <button
            onClick={handleLike}
            disabled={liking}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${
              isLiked ? "text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.5)]" : "text-[#9ca3af] hover:text-red-400"
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            <span>{achievement.likes?.length || 0} Likes</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 text-sm font-medium text-[#9ca3af] hover:text-white transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{achievement.comments?.length || 0} Comments</span>
            {showComments ? (
              <ChevronUp className="h-4 w-4 ml-1" />
            ) : (
              <ChevronDown className="h-4 w-4 ml-1" />
            )}
          </button>
        </div>

        {showComments && (
          <CommentSection
            comments={achievement.comments || []}
            achievementId={achievement._id}
            onCommentAdded={onRefresh}
          />
        )}
      </CardContent>
    </Card>
  );
}

// ==================== MAIN PAGE ====================
export default function Achievements() {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const role = localStorage.getItem("role");

  const fetchFeed = async () => {
    try {
      const { data } = await getAchievementFeed();
      setAchievements(data);
    } catch {
      toast.error("Failed to load achievement feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please log in to view achievements");
      navigate("/");
      return;
    }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setCurrentUserId(payload.id || payload._id || "");
    } catch {
      toast.error("Session expired, please log in again");
      navigate("/");
      return;
    }
    fetchFeed();
  }, []);

  return (
    <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pb-12">
      <Background />
      <Particles />

      <div className="relative z-10 p-8 max-w-4xl mx-auto">
        
        {/* Header - Back Button on Left */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-[rgba(10,10,10,0.2)] p-6 rounded-2xl border border-[rgba(255,255,255,0.05)] backdrop-blur-md">
            <Button 
              variant="outline" 
              onClick={() => navigate(role === "admin" ? "/admin" : "/home")} 
              className={glassButtonClasses}
            >
                back
            </Button>

            <div className="text-right">
              <h1 className="text-3xl font-black tracking-widest text-white drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]">
                WAVE 3.0
              </h1>
              <p className="text-[#9ca3af] tracking-wide font-light text-sm mt-1">Campus Community</p>
            </div>
        </header>

        {/* Title Area & Post Button */}
        <div className="text-center mb-14">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4 drop-shadow-md">Campus Feed</h1>
          <p className="text-lg text-[#9ca3af] font-light tracking-wide mb-8">Celebrate wins, projects, and milestones across the campus</p>
          
          {role !== "admin" && (
            <Button
              onClick={() => setModalOpen(true)}
              className={`${glassButtonClasses} px-8 py-6 text-lg rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)]`}
            >
              <Plus className="h-5 w-5 mr-2" /> Share Achievement
            </Button>
          )}
        </div>

        {/* Feed Area */}
        <main className="space-y-8">
          {loading ? (
            <LoadingSpinner />
          ) : achievements.length === 0 ? (
            <div className="text-center py-20 bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] rounded-2xl">
              <div className="w-20 h-20 rounded-full bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center mx-auto mb-6 shadow-[0_0_15px_rgba(156,163,175,0.2)]">
                <Trophy className="h-10 w-10 text-gray-500" />
              </div>
              <h3 className="text-2xl font-semibold text-white mb-2">No achievements yet</h3>
              <p className="text-[#9ca3af] mb-6">
                {role === "admin"
                  ? "No students have shared achievements from your college yet."
                  : "Be the first to share an achievement with your campus!"}
              </p>
            </div>
          ) : (
            achievements.map((a) => (
              <div key={a._id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AchievementCard
                  achievement={a}
                  currentUserId={currentUserId}
                  onRefresh={fetchFeed}
                />
              </div>
            ))
          )}
        </main>

        {/* Create Modal (students only) */}
        {role !== "admin" && (
          <CreateAchievementModal
            open={modalOpen}
            onOpenChange={setModalOpen}
            onCreated={fetchFeed}
          />
        )}
      </div>
    </div>
  );
}