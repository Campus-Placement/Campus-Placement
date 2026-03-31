import { useState, useEffect, useRef } from "react";
import { X, Send, Bot, User, Camera, Maximize2, Minimize2 } from "lucide-react";
import { sendChatbotMessage, updateCurrentUserProfile, executeAdminMutation, type ChatMessage } from "@/api/api";
import html2canvas from "html2canvas";

const quickActions = [
  { label: "Check Eligibility", message: "Which jobs am I eligible for based on my profile?" },
  { label: "Application Status", message: "What is the status of all my applications?" },
  { label: "Placement Score", message: "Give me my placement readiness score out of 100" },
  { label: "Skill Tips", message: "What skills should I learn to improve my placement chances?" },
  { label: "Deadlines", message: "What are the upcoming application deadlines?" },
  { label: "Interview Prep", message: "Help me prepare for upcoming interviews" },
];

/* ========== Robot SVG Icon (Updated to Monochrome/Glass Theme) ========== */
function RobotIcon({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      {/* Antenna */}
      <line x1="32" y1="6" x2="32" y2="14" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="5" r="3" fill="#9ca3af" className="animate-pulse" />
      {/* Head */}
      <rect x="14" y="14" width="36" height="28" rx="8" fill="url(#robotGrad)" stroke="#9ca3af" strokeWidth="1.5" />
      {/* Eyes */}
      <circle cx="24" cy="28" r="4.5" fill="#000000" />
      <circle cx="40" cy="28" r="4.5" fill="#000000" />
      <circle cx="24" cy="27" r="2" fill="#9ca3af" className="animate-pulse" />
      <circle cx="40" cy="27" r="2" fill="#9ca3af" className="animate-pulse" />
      {/* Mouth */}
      <rect x="24" y="35" width="16" height="3" rx="1.5" fill="#9ca3af" opacity="0.6" />
      {/* Ears */}
      <rect x="8" y="22" width="6" height="12" rx="3" fill="#9ca3af" opacity="0.4" />
      <rect x="50" y="22" width="6" height="12" rx="3" fill="#9ca3af" opacity="0.4" />
      {/* Body */}
      <rect x="20" y="44" width="24" height="14" rx="5" fill="url(#robotGrad2)" stroke="#9ca3af" strokeWidth="1" opacity="0.8" />
      {/* Body light */}
      <circle cx="32" cy="51" r="2.5" fill="#9ca3af" className="animate-pulse" />
      <defs>
        <linearGradient id="robotGrad" x1="14" y1="14" x2="50" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1f2937" />
          <stop offset="1" stopColor="#030712" />
        </linearGradient>
        <linearGradient id="robotGrad2" x1="20" y1="44" x2="44" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1f2937" />
          <stop offset="1" stopColor="#030712" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ========== Small Robot Avatar ========== */
function RobotAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-[rgba(156,163,175,0.1)] border border-[rgba(156,163,175,0.3)] flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
      <Bot className="h-4 w-4 text-[#9ca3af]" />
    </div>
  );
}

/* ========== Typing Indicator ========== */
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <RobotAvatar />
      <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-[rgba(10,10,10,0.4)] border border-[rgba(255,255,255,0.05)] backdrop-blur-md">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#9ca3af] animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-2 h-2 rounded-full bg-[#9ca3af] animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-2 h-2 rounded-full bg-[#9ca3af] animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}

/* ========== MessageBubble ========== */
function MessageBubble({ msg, onConfirmAction }: { msg: ChatMessage, onConfirmAction?: (action: any) => void }) {
  const isUser = msg.role === "user";

  return (
    <div className={`flex items-end gap-2 mb-4 ${isUser ? "flex-row-reverse" : ""}`}>
      {isUser ? (
        <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
          <User className="h-4 w-4 text-gray-300" />
        </div>
      ) : (
        <RobotAvatar />
      )}
      <div className={`max-w-[78%] px-4 py-2.5 text-[13px] leading-relaxed backdrop-blur-md ${
        isUser
          ? "bg-[rgba(156,163,175,0.15)] border border-[rgba(156,163,175,0.3)] rounded-2xl rounded-br-sm text-white shadow-[0_0_15px_rgba(156,163,175,0.1)]"
          : "bg-[rgba(10,10,10,0.5)] border border-[rgba(255,255,255,0.05)] rounded-2xl rounded-bl-sm text-gray-300"
      }`}>
        {msg.image && (
          <img 
            src={msg.image} 
            alt="User attached screen" 
            className="w-full rounded-md mb-2 border border-white/10 opacity-90 hover:opacity-100 transition-opacity"
          />
        )}

        <div className="whitespace-pre-wrap break-words" dangerouslySetInnerHTML={{
          __html: formatMessage(msg.content)
        }} />
        
        {msg.action && (msg.action.actionType === 'CONFIRM_PROFILE_UPDATE' || msg.action.actionType === 'CONFIRM_ADMIN_MUTATION') && (
          <div className="mt-3 flex gap-2">
            <button 
              onClick={() => onConfirmAction && onConfirmAction(msg.action)}
              className="px-3 py-1.5 bg-[rgba(156,163,175,0.15)] text-white border border-[#9ca3af] rounded-md hover:bg-[rgba(156,163,175,0.25)] transition-colors font-medium shadow-[0_0_10px_rgba(156,163,175,0.2)]"
            >
              Confirm Action
            </button>
            <button 
              onClick={() => onConfirmAction && onConfirmAction({ actionType: 'CANCEL' })}
              className="px-3 py-1.5 bg-transparent text-gray-400 border border-[rgba(255,255,255,0.2)] rounded-md hover:text-white hover:border-[rgba(255,255,255,0.4)] transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function formatMessage(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- /gm, '<span class="text-[#9ca3af] mr-1">&#8226;</span> ')
    .replace(/\n/g, '<br/>');
}

/* ========== Main Widget ========== */
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [initialShow, setInitialShow] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  useEffect(() => {
  const timer = setTimeout(() => {
    setInitialShow(false);
  }, 1500); 
  return () => clearTimeout(timer);
}, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  // Welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: "assistant",
        content: "Hi! I'm **CampusBot**, your AI placement assistant. I can help you with:\n\n- Checking job eligibility\n- Tracking applications\n- Resume & interview tips\n- Placement readiness score\n\nHow can I help you today?",
        timestamp: new Date().toISOString(),
      }]);
    }
  }, [isOpen]);

  const handleOpen = () => {
  setIsOpen(true);
  setInitialShow(false);
  setIsHovered(false);
};

  const handleClose = () => {
    setIsOpen(false);
    setIsExpanded(false);
  };

  const handleCaptureScreen = async () => {
    setIsCapturing(true);
    try {
      const canvas = await html2canvas(document.body, { 
        useCORS: true, 
        scale: 1,
        ignoreElements: (element) => element.classList.contains('chatbot-window')
      });
      const base64Image = canvas.toDataURL("image/jpeg", 0.6);
      setAttachedImage(base64Image);
    } catch (error) {
      console.error("Failed to capture screen:", error);
    } finally {
      setIsCapturing(false);
    }
  };  

  const handleAction = async (action: any) => {
    if (action.actionType === 'CANCEL') {
      setMessages((prev) => [...prev, { role: "assistant", content: "Profile update canceled. Let me know if you need anything else!", timestamp: new Date().toISOString() }]);
      return;
    }

    if (action.actionType === 'CONFIRM_PROFILE_UPDATE') {
      setIsLoading(true);
      try {
        await updateCurrentUserProfile(action.updateData);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "✅ **Success!** Your profile has been securely updated in the database. You may need to refresh the page to see the changes visually.", timestamp: new Date().toISOString() }
        ]);
      } catch (error) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "❌ Sorry, there was an error updating your profile. Please try updating it manually on the Profile page.", timestamp: new Date().toISOString() }
        ]);
      } finally {
        setIsLoading(false);
      }
    }

    if (action.actionType === 'CONFIRM_ADMIN_MUTATION') {
      setIsLoading(true);
      try {
        await executeAdminMutation(action.mutationData);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "✅ **Admin Action Successful!** The database has been updated.", timestamp: new Date().toISOString() }
        ]);
      } catch (error: any) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `❌ Database operation failed: ${error.response?.data?.message || 'Unknown error'}.`, timestamp: new Date().toISOString() }
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSend = async (messageText?: string) => {
    const text = (messageText || inputValue).trim();
    if ((!text && !attachedImage) || isLoading) return;

    const imageToSend = attachedImage;

    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
      image: imageToSend || undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setAttachedImage(null);
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      
      const getDynamicNavLinks = () => {
        const links = Array.from(document.querySelectorAll('a'));
        const navMap: Record<string, string> = {};
        
        links.forEach(link => {
          const path = link.getAttribute('href');
          const text = link.innerText?.trim();
          if (path && path.startsWith('/') && text) {
            navMap[path] = text;
          }
        });
        return navMap;
      };

      const uiContext = {
        currentRoute: window.location.pathname,
        pageTitle: document.title,
        availableNavLinks: getDynamicNavLinks(), 
      };

      const { data } = await sendChatbotMessage(text, history, uiContext, imageToSend || undefined);

      setMessages((prev) => [
        ...prev,
        { 
          role: "assistant", 
          content: data.reply, 
          timestamp: data.timestamp,
          action: data.action
        },
      ]);
    } 
    catch (error: any) {
      const errMsg = error.response?.status === 429
        ? "You're sending messages too fast. Please wait a moment."
        : "Sorry, I couldn't process that right now. Please try again.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: errMsg, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const showQuickActions = messages.length <= 1;

  return (
    <div className="font-[Poppins]">
      {/* Welcome Bubble */}
      {!isOpen && (initialShow || isHovered) && (
        <div 
          className="chatbot-bubble fixed bottom-[85px] right-6 z-[99] max-w-[260px] px-4 py-3 rounded-2xl rounded-br-sm bg-[rgba(10,10,10,0.6)] backdrop-blur-md border border-[rgba(255,255,255,0.1)] shadow-2xl cursor-pointer transition-opacity duration-300"
          onClick={handleOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <p className="text-xs text-gray-300 leading-relaxed">
            Hello! I'm your <span className="text-white font-semibold">Campus Assistant</span>. Ask me about jobs, deadlines, resumes, or applications.
          </p>
          <div className="absolute -bottom-2 right-4 w-4 h-4 bg-[rgba(10,10,10,0.9)] border-b border-r border-[rgba(255,255,255,0.1)] rotate-45" />
        </div>
      )}

      {/* Floating Robot Button */}
      <button
        onClick={isOpen ? handleClose : handleOpen}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`chatbot-fab fixed bottom-6 right-6 z-[100] w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 backdrop-blur-md ${
          isOpen
            ? "bg-[rgba(10,10,10,0.6)] border border-[rgba(255,255,255,0.1)] scale-90 shadow-lg"
            : "bg-[rgba(10,10,10,0.5)] border border-[#9ca3af] shadow-[0_0_20px_rgba(156,163,175,0.3)] hover:shadow-[0_0_30px_rgba(156,163,175,0.5)] hover:scale-110 hover:bg-[rgba(156,163,175,0.1)]"
        }`}
      >
        {isOpen ? (
          <X className="h-5 w-5 text-gray-300" />
        ) : (
          <RobotIcon size={36} />
        )}
        {!isOpen && (
          <>
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-black" />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white animate-ping opacity-40" />
          </>
        )}
      </button>

      {isOpen && isExpanded && (
        <div 
          className="fixed inset-0 z-[99] bg-black/40 backdrop-blur-sm transition-opacity duration-300" 
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed inset-0 z-[100] pointer-events-none flex transition-all duration-300 ${
          isExpanded ? "items-center justify-center p-4" : "items-end justify-end pr-6 pb-[100px]"
        }`}>
          
          <div className={`chatbot-window pointer-events-auto bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded
              ? "w-[850px] max-w-[95vw] h-[85vh] rounded-3xl"
              : "w-[380px] max-w-[calc(100vw-3rem)] h-[520px] max-h-[calc(100vh-130px)] rounded-2xl"
          }`}>

          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3.5 bg-[rgba(0,0,0,0.4)] border-b border-[rgba(255,255,255,0.05)] backdrop-blur-md">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-[rgba(156,163,175,0.1)] border border-[rgba(156,163,175,0.2)] flex items-center justify-center">
                <RobotIcon size={26} />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-white border-2 border-black" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-white leading-tight">CampusBot</h3>
              <p className="text-[10px] text-[#9ca3af] font-medium tracking-wide">AI Placement Assistant</p>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-8 h-8 rounded-full hover:bg-[rgba(255,255,255,0.1)] flex items-center justify-center transition-colors"
                title={isExpanded ? "Minimize window" : "Expand window"}
              >
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4 text-gray-400 hover:text-white" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-gray-400 hover:text-white" />
                )}
              </button>
              
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-full hover:bg-[rgba(255,255,255,0.1)] flex items-center justify-center transition-colors"
                title="Close chat"
              >
                <X className="h-4 w-4 text-gray-400 hover:text-white" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 chatbot-messages">
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} onConfirmAction={handleAction} />
            ))}
            {isLoading && <TypingIndicator />}

            {/* Quick Actions */}
            {showQuickActions && (
              <div className="mt-3 mb-2">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2.5 font-medium">Quick actions</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => handleSend(action.message)}
                      className="px-3 py-1.5 text-[11px] rounded-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)] text-gray-400 hover:text-white hover:border-[#9ca3af] hover:bg-[rgba(156,163,175,0.1)] transition-all duration-200 backdrop-blur-sm"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="px-4 py-3 bg-[rgba(0,0,0,0.3)] border-t border-[rgba(255,255,255,0.05)] flex flex-col gap-2 backdrop-blur-md">
            
            {attachedImage && (
              <div className="relative w-24 h-16 rounded-md overflow-hidden border border-[rgba(255,255,255,0.2)]">
                <img src={attachedImage} alt="Preview" className="w-full h-full object-cover opacity-80" />
                <button 
                  onClick={() => setAttachedImage(null)}
                  className="absolute top-1 right-1 bg-black/60 backdrop-blur-sm rounded-full p-0.5 hover:bg-black transition-colors"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex gap-2 items-center">
              <button
                type="button"
                onClick={handleCaptureScreen}
                disabled={isLoading || isCapturing}
                className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.08)] transition-colors disabled:opacity-50"
                title="Capture screen for context"
              >
                {isCapturing ? (
                  <span className="w-4 h-4 border-2 border-white/50 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </button>

              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything..."
                disabled={isLoading}
                className="flex-1 h-10 px-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)] text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#9ca3af] focus:bg-[rgba(255,255,255,0.05)] transition-all disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || (!inputValue.trim() && !attachedImage)}
                className="w-10 h-10 rounded-xl bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center text-[#9ca3af] disabled:opacity-30 disabled:border-[rgba(255,255,255,0.1)] disabled:text-gray-500 disabled:cursor-not-allowed hover:bg-[rgba(156,163,175,0.2)] hover:text-white transition-all duration-200 shadow-[0_0_15px_rgba(156,163,175,0.1)]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}