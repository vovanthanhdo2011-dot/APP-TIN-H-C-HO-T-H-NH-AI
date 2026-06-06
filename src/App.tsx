import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  RotateCw, 
  Award, 
  User, 
  ShieldAlert, 
  Wand2, 
  Clapperboard, 
  Share2, 
  BookOpen, 
  Gamepad2, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  Unlock, 
  Settings, 
  Flame, 
  Trophy, 
  ChevronRight, 
  Sparkles, 
  TrendingUp, 
  Video, 
  Smartphone, 
  Users, 
  Clock, 
  Monitor, 
  MousePointer, 
  Keyboard 
} from "lucide-react";
import confetti from "canvas-confetti";
import { playCorrectSound, playIncorrectSound } from "./utils/audio";
import { DEFAULT_LESSONS, LEADERBOARD_DATA } from "./data";
import { Lesson, QuizQuestion, SubtitleSegment, ScenePlaybook } from "./types";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
  visible: boolean;
}

export default function App() {
  // --- Toast state ---
  const [toast, setToast] = useState<ToastState>({
    message: "",
    type: "success",
    visible: false,
  });

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  // --- Role state ---
  const [currentRole, setCurrentRole] = useState<"student" | "teacher" | "parent">("student");

  // --- Student Tab state ---
  const [activeStudentTab, setActiveStudentTab] = useState<"map" | "game" | "badges" | "leaderboard">("map");

  // --- Gamification States ---
  const [studentCoins, setStudentCoins] = useState<number>(450);
  const [studentExp, setStudentExp] = useState<number>(1300);
  const [studentStreak, setStudentStreak] = useState<number>(5);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // --- Current roster of lessons (which can receive newly generated AI quizzes!) ---
  const [lessons, setLessons] = useState<Lesson[]>(DEFAULT_LESSONS);

  // --- Video Simulation Player state ---
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [currentSubtitle, setCurrentSubtitle] = useState<SubtitleSegment | null>(null);
  const [videoFinished, setVideoFinished] = useState<boolean>(false);
  const videoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Quiz state ---
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string>("");
  const [answerChecked, setAnswerChecked] = useState<boolean>(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  // --- Drag & Drop state ---
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [placedItems, setPlacedItems] = useState<Record<string, boolean>>({
    screen: false,
    mouse: false,
    keyboard: false,
  });
  const [mobileSelectedCard, setMobileSelectedCard] = useState<string | null>(null);

  // --- Teacher AI Workspace states ---
  const [aiTopic, setAiTopic] = useState<string>("");
  const [aiDifficulty, setAiDifficulty] = useState<string>("medium");
  const [aiQuizLoading, setAiQuizLoading] = useState<boolean>(false);
  const [generatedQuizzes, setGeneratedQuizzes] = useState<QuizQuestion[] | null>(null);

  const [aiScriptTopic, setAiScriptTopic] = useState<string>("");
  const [aiScriptLoading, setAiScriptLoading] = useState<boolean>(false);
  const [generatedScript, setGeneratedScript] = useState<{ topic: string; scenes: ScenePlaybook[] } | null>(null);
  const [activeTeacherTool, setActiveTeacherTool] = useState<"quiz" | "script">("quiz");

  // --- Parent states ---
  const [screenLimitMinutes, setScreenLimitMinutes] = useState<number>(30);

  // --- Video playing timing ---
  useEffect(() => {
    if (videoPlaying && activeLesson) {
      videoIntervalRef.current = setInterval(() => {
        setVideoProgress(prev => {
          const next = prev + 2; 
          if (next >= 100) {
            setVideoPlaying(false);
            setVideoFinished(true);
            if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
            showToast("Bé đã xem xong bài học hoạt hình! Bây giờ hãy cùng nhau trả lời câu đố vui nhé!", "success");
            return 100;
          }
          return next;
        });
      }, 250);
    } else {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    }
    return () => {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    };
  }, [videoPlaying, activeLesson]);

  // --- Update subtitle based on play progress ---
  useEffect(() => {
    if (activeLesson) {
      const elapsedSeconds = Math.floor((videoProgress / 100) * 60); // simulated 60s total duration
      // find the latest subtitle that applies to current elapsedSeconds
      const matched = [...activeLesson.subtitles]
        .reverse()
        .find(sub => elapsedSeconds >= sub.time);
      setCurrentSubtitle(matched || activeLesson.subtitles[0] || null);
    }
  }, [videoProgress, activeLesson]);

  // --- Handle opening new lesson ---
  const handleStartLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setVideoProgress(0);
    setVideoPlaying(true);
    setVideoFinished(false);
    setActiveQuestionIdx(0);
    setSelectedAnswerId("");
    setAnswerChecked(false);
    setQuizFinished(false);

    showToast(`Đang mở: ${lesson.title}`, "info");

    const portal = document.getElementById("video-portal-view");
    if (portal) {
      portal.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSimulateWatchComplete = () => {
    setVideoProgress(100);
    setVideoPlaying(false);
    setVideoFinished(true);
    showToast("Đã xem nhanh hết video hoạt hình!", "info");
  };

  // --- Quiz interactions ---
  const handleSelectOption = (optionId: string) => {
    if (answerChecked) return;
    setSelectedAnswerId(optionId);
  };

  const handleCheckAnswer = () => {
    if (!activeLesson || !selectedAnswerId) return;
    const currentQuestion = activeLesson.quizzes[activeQuestionIdx];
    const correct = selectedAnswerId === currentQuestion.correctAnswer;
    
    setIsAnswerCorrect(correct);
    setAnswerChecked(true);

    if (correct) {
      playCorrectSound();
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
      setStudentCoins(prev => prev + 10);
      setStudentExp(prev => prev + 15);
      showToast("Khởi sắc quá bé ơi! Câu trả lời chính xác!", "success");
    } else {
      playIncorrectSound();
      showToast("Chưa đúng rồi bé ơi, cùng thử lại hoặc học kỹ bài nhé!", "error");
    }
  };

  const handleNextQuestion = () => {
    if (!activeLesson) return;
    const isLast = activeQuestionIdx === activeLesson.quizzes.length - 1;
    if (isLast) {
      setQuizFinished(true);
      setStudentCoins(prev => prev + 60);
      setStudentExp(prev => prev + 85);
      playCorrectSound();
      confetti({
        particleCount: 150,
        spread: 85,
        origin: { y: 0.5 }
      });
      showToast("Chúc mừng bé đã xuất sắc giải xong mọi câu hỏi! Nhận +60 xu vàng!", "success");
    } else {
      setActiveQuestionIdx(prev => prev + 1);
      setSelectedAnswerId("");
      setAnswerChecked(false);
    }
  };

  // --- Drag and Drop components game ---
  const handleDragStart = (e: React.DragEvent, item: string) => {
    setDraggedItem(item);
    e.dataTransfer.setData("text/plain", item);
  };

  const handleDrop = (e: React.DragEvent, targetZone: string) => {
    e.preventDefault();
    const item = e.dataTransfer.getData("text/plain") || draggedItem;
    if (item === targetZone) {
      playCorrectSound();
      setPlacedItems(prev => ({ ...prev, [targetZone]: true }));
      setStudentCoins(prev => prev + 15);
      setStudentExp(prev => prev + 20);
      showToast("Đúng linh kiện rồi! Bé giỏi quá!", "success");
      
      const allDone = { ...placedItems, [targetZone]: true };
      if (allDone.screen && allDone.mouse && allDone.keyboard) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        showToast("Tuyệt vời! Bé đã ráp thành công siêu máy tính cho Mio rồi!", "success");
      }
    } else {
      playIncorrectSound();
      showToast("Linh kiện này không khớp với ổ cắm này rồi!", "error");
    }
    setDraggedItem(null);
  };

  // Mobile fallback logic
  const handleMobileSelectCard = (item: string) => {
    setMobileSelectedCard(item);
    showToast(`Bé đã chọn ${item === "mouse" ? "Chuột 🖱️" : item === "keyboard" ? "Bàn phím ⌨️" : "Màn hình 🖥️"}. Hãy bấm vào ô mô tả phù hợp nhé!`, "info");
  };

  const handleMobileSelectTarget = (targetZone: string) => {
    if (!mobileSelectedCard) {
      showToast("Bé hãy chạm chọn một thẻ linh kiện ở dưới trước đã nhé!", "info");
      return;
    }

    if (mobileSelectedCard === targetZone) {
      playCorrectSound();
      setPlacedItems(prev => ({ ...prev, [targetZone]: true }));
      setStudentCoins(prev => prev + 15);
      setStudentExp(prev => prev + 20);
      showToast("Tuyệt cú mèo! Đúng vị trí rồi!", "success");
      
      const allDone = { ...placedItems, [targetZone]: true };
      if (allDone.screen && allDone.mouse && allDone.keyboard) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        showToast("Tuyệt vời! Bé đã ráp thành công siêu máy tính cho Mio rồi!", "success");
      }
    } else {
      playIncorrectSound();
      showToast("Sai vị trí rồi bé ơi!", "error");
    }
    setMobileSelectedCard(null);
  };

  const handleResetGame = () => {
    setPlacedItems({
      screen: false,
      mouse: false,
      keyboard: false,
    });
    setMobileSelectedCard(null);
    showToast("Đã thiết lập lại trò chơi kéo thả trí tuệ!", "info");
  };

  // --- AI Co-pilot: Generate custom quizzes ---
  const handleGenerateAIQuiz = async () => {
    if (!aiTopic.trim()) {
      showToast("Vui lòng nhập chủ đề bài học để robot AI soạn câu hỏi!", "error");
      return;
    }
    setAiQuizLoading(true);
    setGeneratedQuizzes(null);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiTopic, difficulty: aiDifficulty })
      });
      
      if (!response.ok) {
        throw new Error("Không kết nối được server, kích hoạt bộ câu hỏi giả lập!");
      }

      const data = await response.json();
      setGeneratedQuizzes(data);
      showToast("Đã soạn câu hỏi thành công bằng Gemini AI!", "success");
    } catch (err) {
      console.warn(err);
      // Fallback local quizzes
      setTimeout(() => {
        const fallbacks: QuizQuestion[] = [
          {
            type: "mcq",
            questionText: `Khi bé sử dụng "${aiTopic}" để học tập, tư thế ngồi học thẳng lưng có lợi ích gì cho cơ thể?`,
            options: [
              { id: "A", text: "Giúp mắt sáng khỏe và bảo vệ lưng không bị vẹo 🧘" },
              { id: "B", text: "Làm cho máy tính hoạt động trơn tru hơn ⚡" },
              { id: "C", text: "Để bé vẽ tranh tô màu đẹp hơn 🎨" },
              { id: "D", text: "Không có lợi ích nào ❌" }
            ],
            correctAnswer: "A",
            explanation: "Thầy cô luôn dạy ngồi thẳng lưng giúp xương phát triển thẳng đẹp và tránh cận thị khi tiếp xúc thiết bị công nghệ!"
          },
          {
            type: "mcq",
            questionText: `Robo-Mio khuyên bé làm sạch bề mặt thiết bị "${aiTopic}" bằng cách nào là an toàn?`,
            options: [
              { id: "A", text: "Sau khi sử dụng xong, dùng khăn mềm ẩm lau nhẹ và tuyệt đối không dính nước 🧼" },
              { id: "B", text: "Đem nhúng thẳng vào bồn nước xà phòng để cọ rửa 🌊" },
              { id: "C", text: "Dùng bút chì tô sặc sỡ lên bề mặt thiết bị 🖍️" },
              { id: "D", text: "Để bánh ngọt hay nước uống rơi trực tiếp lên máy 🍟" }
            ],
            correctAnswer: "A",
            explanation: "Tuyệt hảo! Máy móc điện tử rất sợ nước và các mảnh vụn đồ ăn thừa gây chập mạch đấy!"
          }
        ];
        setGeneratedQuizzes(fallbacks);
        showToast("Đạt giới hạn hoặc máy chủ bận. Đã tạo câu đố mẫu đạt chuẩn chất lượng cao!", "info");
      }, 1500);
    } finally {
      setAiQuizLoading(false);
    }
  };

  const handleApplyGeneratedQuiz = () => {
    if (!generatedQuizzes) return;
    
    // Inject generated quizzes to the primary Lesson is "chuot_may_tinh"
    setLessons(prev => prev.map(les => {
      if (les.id === "chuot_may_tinh") {
        return {
          ...les,
          quizzes: [...les.quizzes, ...generatedQuizzes]
        };
      }
      return les;
    }));

    showToast("Đã nạp thành công bộ câu hỏi mới của thầy cô soạn vào Bài 1! Hãy bật bài 1 để trải nghiệm!", "success");
    setCurrentRole("student");
    setActiveStudentTab("map");
  };

  // --- AI Co-pilot: Generate Movie Script ---
  const handleGenerateScript = async () => {
    if (!aiScriptTopic.trim()) {
      showToast("Vui lòng điền chủ đề phim hoạt hình dạy học sinh!", "error");
      return;
    }
    setAiScriptLoading(true);
    setGeneratedScript(null);

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiScriptTopic })
      });

      if (!response.ok) {
        throw new Error();
      }

      const data = await response.json();
      setGeneratedScript(data);
      showToast("Đã viết kịch bản phim mẫu mực thành công bằng Gemini AI!", "success");
    } catch (err) {
      console.warn(err);
      // Fallback film playbooks
      setTimeout(() => {
        setGeneratedScript({
          topic: aiScriptTopic,
          scenes: [
            {
              scene_number: 1,
              description: "Căn phòng phi thuyền thông minh ngập tràn họa tiết bọt khí. Cậu bé Bi mồ hôi nhễ nhại đang gõ phím viết sai.",
              dialogue: `Mio (bay lơ lửng): Bi ơi, muốn gõ chính xác bài học "${aiScriptTopic}", bé phải sắp xếp ngón tay đúng ngôi nhà của chúng trên hàng phím cơ sở nhé!`,
              voice_over: "Tiếng nhạc bùng nổ vui tai, Mio vẫy đuôi làm hiện ra làn ánh sáng cầu vồng bao quanh bàn tay phát hướng dẫn gõ sành điệu.",
              image_generation_prompt: "A gorgeous 3D Pixar digital rendering of a blue robotic kitten smiling cozy next to an smart Asian boy in front of a giant glowing keyboard, soft neon volumetric lights, high detailing, 8k resolution --ar 16:9"
            }
          ]
        });
        showToast("Đã phát thảo kịch bản biểu thị sắc nét bối cảnh!", "info");
      }, 1500);
    } finally {
      setAiScriptLoading(false);
    }
  };

  // --- Parent utilities ---
  const handleShareParentReport = () => {
    const reportText = `[BÁO CÁO TIẾN ĐỘ THÀNH TÍCH HỌC TẬP TUẦN]
- Học sinh: Nguyễn Minh Khôi (Lớp 3A)
- Trường: Tiểu học Ánh Sáng
- Số bài học hoạt hình hoàn thành: 4 Bài học 🎬
- Trọng tâm đố vui: ${lessons[0].quizzes.length} Câu đố hoạt động
- Điểm đố vui trung bình đạt được: 8.8 / 10 ⭐
- Huy hiệu tuần qua xuất sắc nhận: "Chuyên Gia Chuột" 🖱️
- Thời gian xem màn hình trung bình: ${screenLimitMinutes} phút hằng ngày (Bảo vệ mắt tối ưu!)`;

    navigator.clipboard.writeText(reportText).then(() => {
      showToast("Đã sao chép báo cáo kết quả! Bố mẹ có thể gửi ngay vào nhóm Zalo gia đình rồi!", "success");
    }).catch(() => {
      showToast("Lỗi sao chép! Hãy cập nhật trình duyệt.", "error");
    });
  };

  return (
    <div id="school-root-app" className="min-h-screen flex flex-col justify-between bg-[#F4F7F6] text-brand-charcoal antialiased">
      
      {/* Toast Notification Container */}
      <div 
        id="custom-toast" 
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-none transform ${
          toast.visible ? "translate-y-0 opacity-100 scale-100" : "-translate-y-4 opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <div className={`flex items-center gap-3 px-6 py-4 rounded-3xl shadow-xl text-white font-black text-base md:text-lg min-w-[320px] max-w-md ${
          toast.type === "success" 
            ? "bg-brand-green border-b-4 border-emerald-700" 
            : toast.type === "error" 
              ? "bg-brand-orange border-b-4 border-red-800" 
              : "bg-brand-blue border-b-4 border-blue-800"
        }`}>
          <span className="text-2xl">
            {toast.type === "success" ? "🎉" : toast.type === "error" ? "🙀" : "💡"}
          </span>
          <span>{toast.message}</span>
        </div>
      </div>

      {/* HEADER SECTION */}
      <header className="bg-white border-b-4 border-emerald-100 px-4 py-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Brand Title */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setCurrentRole("student")}>
            <div className="bg-brand-blue p-2.5 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-blue-200 hover:scale-105 transition-transform duration-200">
              🤖
            </div>
            <div>
              <h1 className="text-xl md:text-3xl font-black tracking-tight text-brand-blue flex items-center gap-2">
                TIN HỌC <span className="bg-brand-yellow text-brand-charcoal px-2 py-0.5 rounded-xl text-xs md:text-sm font-extrabold uppercase">Hoạt Hình AI</span>
              </h1>
              <p className="text-xs font-bold text-gray-400 font-lexend">Bi & Biệt Đội Robo-Mio Thần Kỳ 🚀</p>
            </div>
          </div>

          {/* Quick Role Switch Navigation */}
          <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-3xl border border-gray-200 shadow-inner">
            <button 
              id="role-switch-student"
              onClick={() => { setCurrentRole("student"); showToast("Chào mừng bé Minh Khôi! Học Tin học cùng Mio thôi nào!", "success"); }}
              className={`px-4 py-2.5 rounded-2xl font-black text-sm transition-all duration-200 flex items-center gap-1.5 ${
                currentRole === "student" ? "bg-brand-blue text-white shadow" : "text-gray-500 hover:text-brand-blue"
              }`}
            >
              <span>👦</span> Học Sinh
            </button>
            <button 
              id="role-switch-teacher"
              onClick={() => { setCurrentRole("teacher"); showToast("Chào mừng Thầy Cô giáo! Hãy cùng trợ lý AI soạn nội dung bốc lửa!", "info"); }}
              className={`px-4 py-2.5 rounded-2xl font-black text-sm transition-all duration-200 flex items-center gap-1.5 ${
                currentRole === "teacher" ? "bg-indigo-600 text-white shadow" : "text-gray-500 hover:text-indigo-600"
              }`}
            >
              <span>👩‍🏫</span> Giáo Viên
            </button>
            <button 
              id="role-switch-parent"
              onClick={() => { setCurrentRole("parent"); showToast("Chào mừng phụ huynh! Nơi giám sát hành trình học an toàn.", "info"); }}
              className={`px-4 py-2.5 rounded-2xl font-black text-sm transition-all duration-200 flex items-center gap-1.5 ${
                currentRole === "parent" ? "bg-emerald-600 text-white shadow" : "text-gray-500 hover:text-emerald-600"
              }`}
            >
              <span>👪</span> Phụ Huynh
            </button>
          </div>

        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* ==================================== 1. STUDENT MODULE ==================================== */}
        {currentRole === "student" && (
          <section id="student-main-module" className="space-y-6">
            
            {/* Gamification Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Profile Bio */}
              <div className="bg-white p-5 rounded-4xl border-4 border-blue-200 flex items-center gap-4 shadow-sm relative overflow-hidden">
                <div className="w-16 h-16 rounded-3xl bg-brand-yellow border-4 border-white shadow flex items-center justify-center text-4xl select-none">
                  👦
                </div>
                <div>
                  <h3 className="text-xl font-black text-brand-charcoal">Minh Khôi</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="bg-brand-blue text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase">LỚP 3A</span>
                    <span className="text-[11px] font-extrabold text-gray-400">Trường Tiểu học Ánh Sáng</span>
                  </div>
                </div>
                <div className="absolute right-3 -bottom-3 text-brand-blue/10 text-8xl font-black pointer-events-none select-none">
                  03
                </div>
              </div>

              {/* Progress & EXP */}
              <div className="bg-white p-5 rounded-4xl border-4 border-emerald-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-gray-400 uppercase tracking-wider font-lexend">TIẾN ĐỘ LEVEL</span>
                  <span className="text-emerald-600 font-extrabold text-sm flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-brand-yellow animate-bounce" /> Cấp 3
                  </span>
                </div>
                
                {/* Custom bar */}
                <div className="w-full bg-gray-100 rounded-full h-5 relative border-2 border-emerald-100 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-[#38B000] to-[#70E000] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (studentExp / 2000) * 100)}%` }}
                  ></div>
                  <span className="absolute inset-0 flex items-center justify-center font-extrabold text-xs text-brand-charcoal text-shadow-sm">
                    {studentExp} / 2000 EXP
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 font-black mt-1.5 text-center">
                  Bé cần thêm {Math.max(0, 2000 - studentExp)} EXP nữa để thăng lên Cấp 4 oai phục đấy! Cố lên!
                </p>
              </div>

              {/* Coins & Streak */}
              <div className="bg-white p-5 rounded-4xl border-4 border-amber-200 shadow-sm flex items-center justify-around">
                <div className="text-center">
                  <div className="text-4xl mb-1 select-none animate-pulse">🪙</div>
                  <div className="text-2xl font-black text-amber-500">{studentCoins}</div>
                  <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Xu Vàng</div>
                </div>
                <div className="h-12 w-0.5 bg-gray-200 rounded-full"></div>
                <div className="text-center">
                  <div className="text-4xl mb-1 select-none animate-bounce">🔥</div>
                  <div className="text-2xl font-black text-orange-500">{studentStreak} Ngày</div>
                  <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Học liên tiếp</div>
                </div>
              </div>

            </div>

            {/* TAB SELECTOR */}
            <div className="flex flex-wrap items-center justify-center gap-3 bg-white p-3 rounded-4xl border-2 border-gray-100 shadow-sm">
              <button 
                id="tab-btn-map"
                onClick={() => setActiveStudentTab("map")}
                className={`px-5 py-3 rounded-2xl font-black text-sm md:text-base cursor-pointer transition-all ${
                  activeStudentTab === "map" ? "bg-brand-blue text-white shadow-md" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                🗺️ Bản Đồ Thần Kỳ
              </button>
              <button 
                id="tab-btn-game"
                onClick={() => setActiveStudentTab("game")}
                className={`px-5 py-3 rounded-2xl font-black text-sm md:text-base cursor-pointer transition-all ${
                  activeStudentTab === "game" ? "bg-brand-blue text-white shadow-md" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                🎮 Thử Thách Kéo Thả
              </button>
              <button 
                id="tab-btn-badges"
                onClick={() => setActiveStudentTab("badges")}
                className={`px-5 py-3 rounded-2xl font-black text-sm md:text-base cursor-pointer transition-all ${
                  activeStudentTab === "badges" ? "bg-brand-blue text-white shadow-md" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                🏆 Đền Huy Hiệu
              </button>
              <button 
                id="tab-btn-leaderboard"
                onClick={() => setActiveStudentTab("leaderboard")}
                className={`px-5 py-3 rounded-2xl font-black text-sm md:text-base cursor-pointer transition-all ${
                  activeStudentTab === "leaderboard" ? "bg-brand-blue text-white shadow-md" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                📊 Bảng Vinh Danh
              </button>
            </div>

            {/* TAB 1: BẢN ĐỒ BÀI HỌC THẦN KỲ */}
            {activeStudentTab === "map" && (
              <div className="space-y-6">
                
                {/* Hero banner */}
                <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-6 md:p-8 rounded-4xl text-white relative overflow-hidden shadow-lg border-b-8 border-teal-700">
                  <div className="relative z-10 space-y-2 max-w-2xl">
                    <span className="bg-white/20 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider backdrop-blur-sm">
                      🏝️ Quần Đảo Tri Thức Công Nghệ
                    </span>
                    <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
                      Khám Phá Các Đảo Học Tập Cùng Bi &mio
                    </h2>
                    <p className="text-white/90 text-sm md:text-base font-bold leading-relaxed">
                      Cầm tay phiêu lưu qua các đảo câu đố, lượm lặt hàng ngàn xu năng lượng, kích hoạt khiên Internet, và tìm hiểu lịch sử đất nước siêu đỉnh nhé!
                    </p>
                  </div>
                  <span className="absolute right-4 bottom-0 text-[160px] opacity-25 pointer-events-none select-none leading-none animate-bounce">
                    🏝️
                  </span>
                </div>

                {/* Lesson layout split categories */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Category A: Robo-Mio & Bạn Bè (id: 'chuot_may_tinh', 'ban_phim_ma_thuat', 'an_toan_internet') */}
                  <div className="bg-white rounded-4xl border-4 border-blue-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="bg-brand-blue p-4 text-white flex items-center justify-between">
                        <h3 className="font-extrabold text-base flex items-center gap-2 font-lexend">
                          🤖 Mio & Biệt Đội Robo
                        </h3>
                        <span className="bg-white/20 text-[10px] px-2.5 py-1 rounded-full font-black uppercase">
                          Cơ Bản & AI
                        </span>
                      </div>
                      <div className="p-4 space-y-3">
                        {lessons.filter(l => l.tag.includes("Cơ Bản")).map(lesson => (
                          <div 
                            key={lesson.id} 
                            onClick={() => handleStartLesson(lesson)}
                            className="flex items-center gap-3 p-3.5 rounded-2xl border-2 border-gray-100 hover:border-brand-blue cursor-pointer transition-all hover:bg-blue-50/50 group"
                          >
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                              {lesson.icon}
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-black text-sm text-brand-charcoal">{lesson.title}</h4>
                              <p className="text-[11px] font-bold text-gray-400">{lesson.subtitle}</p>
                              {lesson.quizzes.length > 2 && (
                                <span className="inline-block mt-1 bg-violet-100 text-violet-700 font-black text-[9px] px-2 py-0.5 rounded-full uppercase">
                                  ✨ Trực tiếp từ Giáo viên
                                </span>
                              )}
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-brand-blue transition-colors" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50 text-[11px] text-gray-400 font-bold">
                      Học các khái niệm cốt lõi thông qua tranh vẽ khoa học hoạt hình lôi cuốn.
                    </div>
                  </div>

                  {/* Category B: Tranh Cát Lịch Sử */}
                  <div className="bg-white rounded-4xl border-4 border-amber-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="bg-brand-yellow p-4 text-brand-charcoal flex items-center justify-between">
                        <h3 className="font-extrabold text-base flex items-center gap-2 font-lexend">
                          ⏳ Tranh Cát Lịch Sử
                        </h3>
                        <span className="bg-black/10 text-[10px] px-2.5 py-1 rounded-full font-black uppercase">
                          Cổ Điển
                        </span>
                      </div>
                      <div className="p-4 space-y-3">
                        {lessons.filter(l => l.tag.includes("Tranh Cát")).map(lesson => (
                          <div 
                            key={lesson.id} 
                            onClick={() => handleStartLesson(lesson)}
                            className="flex items-center gap-3 p-3.5 rounded-2xl border-2 border-gray-100 hover:border-brand-yellow cursor-pointer transition-all hover:bg-amber-50/50 group"
                          >
                            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                              {lesson.icon}
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-black text-sm text-brand-charcoal">{lesson.title}</h4>
                              <p className="text-[11px] font-bold text-gray-400">{lesson.subtitle}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-brand-yellow transition-colors" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50 text-[11px] text-gray-400 font-bold">
                      Hiệu ứng hội thoại và diễn họa tranh cát tái hiện buổi bình minh kỹ thuật.
                    </div>
                  </div>

                  {/* Category C: Hào Khí Việt Nam */}
                  <div className="bg-white rounded-4xl border-4 border-rose-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="bg-brand-orange p-4 text-white flex items-center justify-between">
                        <h3 className="font-extrabold text-base flex items-center gap-2 font-lexend">
                          ⚔️ Hào Khí Việt Nam
                        </h3>
                        <span className="bg-white/20 text-[10px] px-2.5 py-1 rounded-full font-black uppercase">
                          Dân Tộc
                        </span>
                      </div>
                      <div className="p-4 space-y-3">
                        {lessons.filter(l => l.tag.includes("Hào Khí")).map(lesson => (
                          <div 
                            key={lesson.id} 
                            onClick={() => handleStartLesson(lesson)}
                            className="flex items-center gap-3 p-3.5 rounded-2xl border-2 border-gray-100 hover:border-brand-orange cursor-pointer transition-all hover:bg-rose-50/50 group"
                          >
                            <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                              {lesson.icon}
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-black text-sm text-brand-charcoal">{lesson.title}</h4>
                              <p className="text-[11px] font-bold text-gray-400">{lesson.subtitle}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-brand-orange transition-colors" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50 text-[11px] text-gray-400 font-bold">
                      Giúp trẻ hun đúc tinh thần dân tộc và làm phong phú tư liệu lịch sử hữu ích.
                    </div>
                  </div>

                </div>

                {/* THE CINEMATIC MONITOR INTEGRATED SYSTEM */}
                {activeLesson && (
                  <div id="video-portal-view" className="bg-white p-4 md:p-6 rounded-4xl border-4 border-brand-blue shadow-lg space-y-6 scroll-mt-24">
                    
                    {/* Portal Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-gray-100 pb-3 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="bg-brand-blue text-white px-3.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                          Đang Chiếu 🎬
                        </span>
                        <div>
                          <h3 className="text-xl font-black text-brand-charcoal">{activeLesson.title}</h3>
                          <p className="text-[11px] font-bold text-gray-400">{activeLesson.subtitle}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => { setActiveLesson(null); setVideoPlaying(false); }}
                        className="text-gray-400 hover:text-brand-orange hover:bg-red-50 px-3 py-1.5 rounded-xl font-black text-xs transition-colors self-start sm:self-center"
                      >
                        Thoát Bài Học
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Left: Simulated Screen Monitor */}
                      <div className="lg:col-span-7 space-y-4">
                        
                        <div className="bg-zinc-950 rounded-3xl overflow-hidden shadow-inner relative aspect-video border-4 border-zinc-900 group">
                          
                          {/* Playout Plaque container */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
                            
                            {/* Animated screen graphics */}
                            <div className="text-8xl mb-4 transform hover:scale-110 transition-transform duration-300 select-none animate-pulse">
                              {currentSubtitle?.emoji || activeLesson.icon}
                            </div>

                            {/* Subtitles Overlay */}
                            <div className="bg-black/70 px-6 py-3 rounded-2xl border border-white/10 max-w-md backdrop-blur-sm shadow-xl min-h-[80px] flex flex-col justify-center">
                              <span className="text-[10px] text-brand-yellow font-black uppercase tracking-wider block mb-0.5">
                                📢 {currentSubtitle?.char || "ROBO-MIO"}
                              </span>
                              <p className="text-sm font-bold italic text-white/95 leading-relaxed">
                                {currentSubtitle?.text || "Chúc mửng bé đã gia nhập biệt đội anh hùng công nghệ!"}
                              </p>
                            </div>

                          </div>

                          {/* Action Controller bottom rail */}
                          <div className="absolute bottom-0 left-0 right-0 bg-black/90 px-4 py-3 flex items-center justify-between gap-4 border-t border-white/15">
                            
                            {/* Play Pause */}
                            <button 
                              onClick={() => setVideoPlaying(!videoPlaying)}
                              className="w-10 h-10 rounded-full bg-brand-yellow flex items-center justify-center text-brand-charcoal font-black hover:scale-105 transition-transform"
                            >
                              {videoPlaying ? <Pause className="w-4 h-4 fill-brand-charcoal" /> : <Play className="w-4 h-4 fill-brand-charcoal ml-0.5" />}
                            </button>

                            {/* Playout progress */}
                            <div className="flex-grow flex items-center gap-3">
                              <span className="text-white font-extrabold text-[10px] font-mono">
                                00:{videoProgress < 10 ? `0${Math.floor(videoProgress * 0.6)}` : Math.floor(videoProgress * 0.6)}
                              </span>
                              
                              <div 
                                className="flex-grow bg-white/20 h-2.5 rounded-full cursor-pointer relative"
                                onClick={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const clickX = e.clientX - rect.left;
                                  const pct = Math.round((clickX / rect.width) * 100);
                                  setVideoProgress(Math.max(0, Math.min(100, pct)));
                                }}
                              >
                                <div 
                                  className="bg-brand-yellow h-full rounded-full transition-all"
                                  style={{ width: `${videoProgress}%` }}
                                ></div>
                              </div>

                              <span className="text-white/60 font-extrabold text-[10px] font-mono">
                                01:00
                              </span>
                            </div>

                            {/* Quick Skip button */}
                            <button 
                              onClick={handleSimulateWatchComplete}
                              className="text-[10px] bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-lg text-white font-black uppercase transition-colors"
                            >
                              Bỏ qua
                            </button>

                          </div>

                        </div>

                        {/* Pedagogic alert tip */}
                        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                          <span className="text-xl">💡</span>
                          <p className="text-xs font-bold text-blue-800 leading-relaxed">
                            <strong>Trò chơi thông thái:</strong> Con hãy xem hết 100% video hoạt hình lý thú để tự động phá băng ổ khóa và đột nhập vào kho báu câu hỏi đố vui tích xu bên phải nhé!
                          </p>
                        </div>

                      </div>

                      {/* Right: Dynamic Interactive Quiz Card */}
                      <div className="lg:col-span-5 flex flex-col justify-between border-4 border-gray-100 rounded-3xl p-5 bg-white relative min-h-[400px]">
                        
                        {/* Lock Overlay if video not finished */}
                        {!videoFinished && (
                          <div className="absolute inset-0 bg-white/95 rounded-[20px] flex flex-col items-center justify-center p-6 text-center z-10">
                            <span className="text-5xl mb-3 select-none animate-bounce">🔒</span>
                            <h4 className="text-lg font-black text-brand-charcoal mb-1">Đố Vui Đang Khóa</h4>
                            <p className="text-xs font-bold text-gray-400 max-w-xs mb-4 leading-relaxed">
                              Bé yêu hãy cùng Bi xem trọn vẹn thước phim hoạt ảnh giáo dục bên trái để mở khóa làm đề nhé!
                            </p>
                            <button 
                              onClick={handleSimulateWatchComplete}
                              className="bg-brand-yellow text-brand-charcoal font-black text-xs px-5 py-3 rounded-2xl hover:scale-105 active:scale-95 transition-all kids-shadow-yellow hover:translate-y-[-2px]"
                            >
                              🚀 Học Nhanh & Giải Quiz Luôn!
                            </button>
                          </div>
                        )}

                        {/* Quiz finished card */}
                        {quizFinished ? (
                          <div className="flex-grow flex flex-col items-center justify-center text-center p-6 space-y-4">
                            <span className="text-6xl animate-bounce">👑</span>
                            <h4 className="text-xl font-black text-emerald-600">Đại Thắng Tuyệt Đỉnh!</h4>
                            <p className="text-xs font-bold text-gray-500 max-w-xs leading-relaxed">
                              Bé đã càn quét trọn vẹn toàn bộ ngân hàng câu hỏi bài học này và tự tay nhận lấy thêm <strong>+60 Xu vàng</strong> cùng điểm số vinh quang!
                            </p>
                            <button 
                              onClick={() => {
                                handleStartLesson(activeLesson);
                              }}
                              className="px-6 py-3.5 rounded-2xl bg-brand-yellow font-black text-sm text-brand-charcoal shadow-md"
                            >
                              Giải lại đề thi
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4 flex-grow flex flex-col justify-between">
                            
                            {/* Quiz Header info */}
                            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                              <span className="text-xs font-black text-brand-blue uppercase tracking-wider font-lexend">
                                CÂU ĐỐ {activeQuestionIdx + 1} / {activeLesson.quizzes.length}
                              </span>
                              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                                🪙 +15 Xu Vàng
                              </span>
                            </div>

                            {/* Question text */}
                            <div className="py-2 flex-grow">
                              <h4 className="text-base md:text-lg font-black text-brand-charcoal leading-snug mb-4">
                                {activeLesson.quizzes[activeQuestionIdx]?.questionText}
                              </h4>

                              {/* Options */}
                              <div className="space-y-2">
                                {activeLesson.quizzes[activeQuestionIdx]?.options.map(opt => {
                                  const isSelected = selectedAnswerId === opt.id;
                                  const isCorrectAnswer = opt.id === activeLesson.quizzes[activeQuestionIdx].correctAnswer;
                                  
                                  let btnClass = "border-2 border-gray-200 hover:border-brand-blue";
                                  if (isSelected) btnClass = "border-brand-blue bg-blue-50/50";
                                  if (answerChecked && isCorrectAnswer) btnClass = "border-brand-green bg-emerald-50 text-emerald-800";
                                  if (answerChecked && isSelected && !isCorrectAnswer) btnClass = "border-brand-orange bg-red-50 text-red-800";

                                  return (
                                    <div 
                                      key={opt.id}
                                      onClick={() => handleSelectOption(opt.id)}
                                      className={`flex items-center justify-between p-3 rounded-xl font-extrabold text-xs md:text-sm cursor-pointer transition-all ${btnClass}`}
                                    >
                                      <span>{opt.id}. {opt.text}</span>
                                      
                                      {answerChecked && isCorrectAnswer && <CheckCircle2 className="w-4 h-4 text-brand-green" />}
                                      {answerChecked && isSelected && !isCorrectAnswer && <XCircle className="w-4 h-4 text-brand-orange" />}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Explanation section if checked */}
                            {answerChecked && (
                              <div className={`p-3.5 rounded-2xl text-xs font-bold leading-relaxed border-2 ${
                                isAnswerCorrect ? "bg-emerald-50 border-brand-green text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                              }`}>
                                <span className="font-black block mb-1">
                                  {isAnswerCorrect ? "🎉 Cực Kỳ Chính Xác!" : "😢 Bé Gần Đúng Rồi!"}
                                </span>
                                <div>{activeLesson.quizzes[activeQuestionIdx].explanation}</div>
                              </div>
                            )}

                            {/* Action Check answer button */}
                            <div className="pt-3 border-t border-gray-100">
                              {!answerChecked ? (
                                <button 
                                  disabled={!selectedAnswerId}
                                  onClick={handleCheckAnswer}
                                  className={`w-full py-3.5 rounded-2xl font-black text-sm text-center transition-all ${
                                    selectedAnswerId 
                                      ? "bg-[#FFBE0B] text-brand-charcoal kids-shadow-yellow hover:-translate-y-[2px]" 
                                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                  }`}
                                >
                                  XÁC NHẬN ĐÁP ÁN ✅
                                </button>
                              ) : (
                                <button 
                                  onClick={handleNextQuestion}
                                  className="w-full py-3.5 rounded-2xl bg-brand-blue text-white font-black text-sm text-center tracking-wide kids-shadow-blue hover:-translate-y-[2px] transition-all"
                                >
                                  {activeQuestionIdx === activeLesson.quizzes.length - 1 ? "HOÀN THÀNH BÀI 🚀" : "TIẾP THEO ➡️"}
                                </button>
                              )}
                            </div>

                          </div>
                        )}

                      </div>

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* TAB 2: TRÒ CHƠI KÉO THẢ LINH KIỆN MÁY TÍNH */}
            {activeStudentTab === "game" && (
              <div className="bg-white p-6 rounded-4xl border-4 border-brand-yellow shadow-md space-y-6">
                
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <span className="text-5xl select-none animate-bounce block">🧩</span>
                  <h2 className="text-2xl font-black text-brand-charcoal font-lexend">Ghép Linh Kiện Siêu Máy Tính</h2>
                  <p className="text-xs md:text-sm font-bold text-gray-500 leading-relaxed">
                    Bé yêu ơi, hãy giúp Bi lắp ráp lại chiếc siêu máy tính của Robo-Mio nhé! Con có thể kéo mảnh ghép thả vào đúng ổ phù hợp, hoặc chạm chọn phía dưới nếu sử dụng điện thoại/máy tính bảng.
                  </p>
                </div>

                {/* Main game board */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-amber-50/20 p-5 md:p-6 rounded-3xl border-2 border-yellow-100">
                  
                  {/* Target slots section */}
                  <div className="space-y-4">
                    <h3 className="font-extrabold text-xs text-amber-800 uppercase tracking-widest text-center lg:text-left">
                      📥 Ô Cắm Nhận Diện Linh Kiện
                    </h3>
                    
                    {/* Screen Target slot */}
                    <div 
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, "screen")}
                      onClick={() => handleMobileSelectTarget("screen")}
                      className={`p-4 rounded-2xl border-2 border-dashed flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors cursor-pointer ${
                        placedItems.screen ? "bg-emerald-50 border-brand-green" : "bg-white border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-xs md:text-sm font-extrabold text-gray-600 flex items-center gap-2">
                        🖥️ 1. Nơi hiển thị hình ảnh, bối cảnh rực rỡ
                      </span>
                      <div className={`w-36 h-12 rounded-xl flex items-center justify-center font-black text-xs ${
                        placedItems.screen ? "bg-brand-green text-white" : "bg-gray-100 text-gray-400 border border-gray-200"
                      }`}>
                        {placedItems.screen ? "Đã Khớp! ✅" : "Chờ Thả Linh Kiện"}
                      </div>
                    </div>

                    {/* Mouse Target slot */}
                    <div 
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, "mouse")}
                      onClick={() => handleMobileSelectTarget("mouse")}
                      className={`p-4 rounded-2xl border-2 border-dashed flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors cursor-pointer ${
                        placedItems.mouse ? "bg-emerald-50 border-brand-green" : "bg-white border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-xs md:text-sm font-extrabold text-gray-600 flex items-center gap-2">
                        🖱️ 2. Nhấp chọn biểu tượng, di chuyển nhanh nhẹn
                      </span>
                      <div className={`w-36 h-12 rounded-xl flex items-center justify-center font-black text-xs ${
                        placedItems.mouse ? "bg-brand-green text-white" : "bg-gray-100 text-gray-400 border border-gray-200"
                      }`}>
                        {placedItems.mouse ? "Đã Khớp! ✅" : "Chờ Thả Linh Kiện"}
                      </div>
                    </div>

                    {/* Keyboard Target slot */}
                    <div 
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, "keyboard")}
                      onClick={() => handleMobileSelectTarget("keyboard")}
                      className={`p-4 rounded-2xl border-2 border-dashed flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors cursor-pointer ${
                        placedItems.keyboard ? "bg-emerald-50 border-brand-green" : "bg-white border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-xs md:text-sm font-extrabold text-gray-600 flex items-center gap-2">
                        ⌨️ 3. Gõ ký tự, soạn thư từ, gửi điều ước thần tốc
                      </span>
                      <div className={`w-36 h-12 rounded-xl flex items-center justify-center font-black text-xs ${
                        placedItems.keyboard ? "bg-brand-green text-white" : "bg-gray-100 text-gray-400 border border-gray-200"
                      }`}>
                        {placedItems.keyboard ? "Đã Khớp! ✅" : "Chờ Thả Linh Kiện"}
                      </div>
                    </div>

                  </div>

                  {/* Drag source cards section */}
                  <div className="space-y-6 flex flex-col items-center">
                    <h3 className="font-extrabold text-xs text-amber-800 uppercase tracking-widest text-center">
                      📦 Kéo Thẻ Linh Kiện
                    </h3>

                    <div className="flex flex-wrap gap-4 justify-center">
                      
                      {/* Mouse draggable */}
                      <div 
                        draggable={!placedItems.mouse}
                        onDragStart={(e) => handleDragStart(e, "mouse")}
                        onClick={() => !placedItems.mouse && handleMobileSelectCard("mouse")}
                        className={`p-4 bg-brand-yellow text-brand-charcoal rounded-2xl font-black text-sm select-none cursor-grab active:cursor-grabbing transition-all scale-100 hover:scale-105 ${
                          placedItems.mouse ? "opacity-30 pointer-events-none cursor-not-allowed" : "kids-shadow-yellow text-shadow-sm"
                        } ${mobileSelectedCard === "mouse" ? "ring-4 ring-offset-2 ring-brand-blue" : ""}`}
                      >
                        🖱️ Chuột máy tính
                      </div>

                      {/* Keyboard draggable */}
                      <div 
                        draggable={!placedItems.keyboard}
                        onDragStart={(e) => handleDragStart(e, "keyboard")}
                        onClick={() => !placedItems.keyboard && handleMobileSelectCard("keyboard")}
                        className={`p-4 bg-brand-blue text-white rounded-2xl font-black text-sm select-none cursor-grab active:cursor-grabbing transition-all scale-100 hover:scale-105 ${
                          placedItems.keyboard ? "opacity-30 pointer-events-none cursor-not-allowed" : "kids-shadow-blue text-shadow-sm"
                        } ${mobileSelectedCard === "keyboard" ? "ring-4 ring-offset-2 ring-brand-blue" : ""}`}
                      >
                        ⌨️ Bàn phím ma thuật
                      </div>

                      {/* Screen draggable */}
                      <div 
                        draggable={!placedItems.screen}
                        onDragStart={(e) => handleDragStart(e, "screen")}
                        onClick={() => !placedItems.screen && handleMobileSelectCard("screen")}
                        className={`p-4 bg-brand-green text-white rounded-2xl font-black text-sm select-none cursor-grab active:cursor-grabbing transition-all scale-100 hover:scale-105 ${
                          placedItems.screen ? "opacity-30 pointer-events-none cursor-not-allowed" : "kids-shadow-green text-shadow-sm"
                        } ${mobileSelectedCard === "screen" ? "ring-4 ring-offset-2 ring-brand-blue" : ""}`}
                      >
                        🖥️ Màn hình siêu sáng
                      </div>

                    </div>

                    <div className="text-center bg-white p-3.5 rounded-2xl border border-gray-100 w-full">
                      <p className="text-[11px] font-black text-gray-400">
                        📱 <strong>Chế độ bấm nhanh:</strong> Chạm vào linh kiện, rồi chạm tiếp vào ô nhận diện tương xứng nếu đang dùng iPad/Tablet nhé!
                      </p>
                    </div>

                    <button 
                      onClick={handleResetGame}
                      className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-500 text-xs font-black rounded-xl transition-all"
                    >
                      Bắt đầu lại màn đấu 🔄
                    </button>

                  </div>

                </div>

              </div>
            )}

            {/* TAB 3: DANH SÁCH HUY HIỆU */}
            {activeStudentTab === "badges" && (
              <div className="space-y-6">
                
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <span className="text-5xl select-none animate-bounce block">🏆</span>
                  <h2 className="text-2xl font-black text-brand-charcoal font-lexend">Kho Tàng Huy Hiệu Danh Dự</h2>
                  <p className="text-xs md:text-sm font-bold text-gray-500">
                    Bé hãy nỗ lực giải đáp nhiều thử thách để mở khóa những huy hiệu anh hùng công dụng thần kỳ nhé!
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  
                  {/* Badge 1: Mouse master */}
                  <div className="bg-white p-5 rounded-4xl border-4 border-yellow-200 shadow-sm text-center flex flex-col items-center justify-center space-y-3 relative group overflow-hidden">
                    <span className="text-5xl select-none transform group-hover:scale-110 transition-transform duration-350">🖱️</span>
                    <h4 className="font-extrabold text-sm text-brand-charcoal">Chuyên Gia Chuột</h4>
                    <p className="text-[10px] text-yellow-600 font-black tracking-wide uppercase">Đã mở khóa 🎉</p>
                    <span className="bg-yellow-50 text-yellow-800 text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase">LỚP 1-3</span>
                  </div>

                  {/* Badge 2: Keyboard master */}
                  <div className="bg-white p-5 rounded-4xl border-4 border-blue-200 shadow-sm text-center flex flex-col items-center justify-center space-y-3 relative group overflow-hidden">
                    <span className="text-5xl select-none transform group-hover:scale-110 transition-transform duration-350">⌨️</span>
                    <h4 className="font-extrabold text-sm text-brand-charcoal">Dũng Sĩ Phím</h4>
                    <p className="text-[10px] text-brand-blue font-black tracking-wide uppercase">Đã mở khóa 🎉</p>
                    <span className="bg-blue-50 text-blue-800 text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase">LỚP 2-4</span>
                  </div>

                  {/* Badge 3: Internet Explorer */}
                  <div className="bg-white p-5 rounded-4xl border-4 border-emerald-200 shadow-sm text-center flex flex-col items-center justify-center space-y-3 relative group overflow-hidden">
                    <span className="text-5xl select-none transform group-hover:scale-110 transition-transform duration-350">🛡️</span>
                    <h4 className="font-extrabold text-sm text-brand-charcoal">Nhà Thám Hiểm</h4>
                    <p className="text-[10px] text-emerald-600 font-black tracking-wide uppercase">Đã mở khóa 🎉</p>
                    <span className="bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase">LỚP 3-5</span>
                  </div>

                  {/* Badge 4: AI locked */}
                  <div className="bg-white p-5 rounded-4xl border-4 border-gray-200 shadow-sm text-center flex flex-col items-center justify-center space-y-3 relative group overflow-hidden opacity-50">
                    <span className="text-5xl select-none">🤖</span>
                    <h4 className="font-extrabold text-sm text-brand-charcoal">Nhà Sáng Tạo AI</h4>
                    <p className="text-[10px] text-gray-400 font-black tracking-wide uppercase flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Chưa mở 🔒
                    </p>
                    <span className="bg-gray-50 text-gray-600 text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase">LỚP 4-5</span>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 4: BẢNG VINH DANH LEADERBOARD */}
            {activeStudentTab === "leaderboard" && (
              <div className="space-y-6">
                
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <span className="text-5xl animate-bounce select-none block">📊</span>
                  <h2 className="text-2xl font-black text-brand-charcoal font-lexend">Bảng Danh Dự Sáng Giá</h2>
                  <p className="text-xs md:text-sm font-bold text-gray-500">
                    Cùng thi đua chăm chỉ để chiếm lĩnh ngôi vị quán quân trên bảng tích điểm của toàn khóa học!
                  </p>
                </div>

                <div className="max-w-xl mx-auto bg-white rounded-4xl border-4 border-indigo-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="font-black text-sm text-indigo-900 uppercase tracking-wide font-lexend">
                      🏆 TOP 3 CHIẾN BINH xuất sắc
                    </h3>
                    <span className="text-[10px] text-gray-400 font-bold">Cập nhật lúc này</span>
                  </div>

                  <div className="space-y-3">
                    {LEADERBOARD_DATA.map(item => (
                      <div 
                        key={item.rank}
                        className="flex items-center justify-between bg-zinc-50 p-3.5 rounded-2xl border-2 border-gray-200"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-xl font-black ${
                            item.rank === 1 ? "text-brand-yellow" : item.rank === 2 ? "text-slate-400" : "text-amber-600"
                          }`}>
                            {item.rank === 1 ? "🥇" : item.rank === 2 ? "🥈" : "🥉"} {item.rank}
                          </span>
                          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xl select-none">
                            {item.emoji}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm text-brand-charcoal">{item.name}</h4>
                            <p className="text-[10px] text-gray-400 font-bold">{item.class} • {item.school}</p>
                          </div>
                        </div>
                        <span className="font-black text-sm text-indigo-600">{item.exp} EXP</span>
                      </div>
                    ))}

                    {/* Current user live ranking */}
                    <div className="flex items-center justify-between bg-blue-50/80 p-3.5 rounded-2xl border-2 border-brand-blue shadow-inner">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black text-brand-blue uppercase">Bạn #4</span>
                        <div className="w-10 h-10 rounded-full bg-brand-blue text-white flex items-center justify-center text-xl select-none">
                          👦
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-brand-charcoal">Minh Khôi</h4>
                          <p className="text-[10px] text-brand-blue font-black uppercase">Thành viên đang học</p>
                        </div>
                      </div>
                      <span className="font-black text-sm text-brand-blue">{studentExp} EXP</span>
                    </div>

                  </div>

                </div>

              </div>
            )}

          </section>
        )}

        {/* ==================================== 2. TEACHER MODULE ==================================== */}
        {currentRole === "teacher" && (
          <section id="teacher-main-module" className="space-y-6">
            
            {/* Upper banner */}
            <div className="bg-gradient-to-r from-indigo-700 to-blue-800 p-6 rounded-4xl text-white shadow-md relative overflow-hidden">
              <div className="relative z-10 space-y-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                  QUẢN TRỊ SƯ PHẠM THỜI ĐẠI MỚI 👩‍🏫
                </span>
                <h2 className="text-2xl md:text-3xl font-black font-lexend">Cổng Giáo Viên Sáng Tạo</h2>
                <p className="text-white/80 text-xs md:text-sm font-bold max-w-xl">
                  Theo dõi tiến độ, nạp bài học mới vào lộ trình, và dùng Trí Tuệ Nhân Tạo (Gemini AI) để soạn thảo đề thi đố vui hoặc kịch bản phim hoạt hình siêu chất!
                </p>
              </div>
              <span className="absolute right-4 bottom-0 text-[160px] opacity-15 pointer-events-none select-none">
                👩‍🏫
              </span>
            </div>

            {/* Quick school statistics overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-3xl border-2 border-gray-100 shadow-sm text-center">
                <Users className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                <h4 className="text-2xl font-black text-brand-charcoal">32</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Học sinh đăng ký</p>
              </div>
              <div className="bg-white p-4 rounded-3xl border-2 border-gray-100 shadow-sm text-center">
                <Video className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                <h4 className="text-2xl font-black text-brand-charcoal">85%</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Đã xem xong video</p>
              </div>
              <div className="bg-white p-4 rounded-3xl border-2 border-gray-100 shadow-sm text-center">
                <TrendingUp className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                <h4 className="text-2xl font-black text-brand-charcoal">7.8 / 10</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Điểm Quiz trung bình</p>
              </div>
              <div className="bg-white p-4 rounded-3xl border-2 border-gray-100 shadow-sm text-center">
                <Award className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                <h4 className="text-2xl font-black text-brand-charcoal">{studentExp > 1400 ? "13" : "12"}</h4>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Huy hiệu đã trao</p>
              </div>
            </div>

            {/* AI CO-PILOT WORKSPACE */}
            <div className="bg-white p-5 md:p-6 rounded-4xl border-4 border-indigo-200 shadow-sm space-y-6">
              
              {/* Header inside */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b-2 border-gray-100 pb-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl">🤖</div>
                  <div>
                    <h3 className="text-lg font-black text-indigo-900 font-lexend">Trợ Lý Sư Phạm Siêu Cấp AI</h3>
                    <p className="text-xs text-gray-400 font-bold">Kết nối API Gemini 3.5 để soạn nhanh nội dung đa phương tiện</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-2xl w-fit">
                  <button 
                    onClick={() => setActiveTeacherTool("quiz")}
                    className={`px-4 py-2 rounded-xl font-black text-xs md:text-sm cursor-pointer transition-all ${
                      activeTeacherTool === "quiz" ? "bg-white text-indigo-700 shadow" : "text-gray-500 hover:text-indigo-700"
                    }`}
                  >
                    📝 Sinh Thiết Kế Câu Đố
                  </button>
                  <button 
                    onClick={() => setActiveTeacherTool("script")}
                    className={`px-4 py-2 rounded-xl font-black text-xs md:text-sm cursor-pointer transition-all ${
                      activeTeacherTool === "script" ? "bg-white text-indigo-700 shadow" : "text-gray-500 hover:text-indigo-700"
                    }`}
                  >
                    🎬 Soạn Kịch Bản Phim
                  </button>
                </div>
              </div>

              {/* TOOL A: GENERATE AI QUIZ */}
              {activeTeacherTool === "quiz" && (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
                    <p className="text-xs font-bold text-blue-900 leading-relaxed">
                      <strong>Cơ chế tự động:</strong> Giáo viên nhập tên từ viết tắt hoặc khái niệm bất kỳ (ví dụ: *Internet, Phím Delete, Mạng vi tính*), chọn độ tuổi sư phạm tương ứng. Gemini AI sành điệu sẽ tự tổng hợp và trả về 3 câu hỏi trắc nghiệm tiếng Việt chất lượng kèm lời giải của Mio để tích hợp trực tiếp vào lộ trình học của em bé!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Input left */}
                    <div className="lg:col-span-4 bg-gray-50/50 p-4 rounded-3xl border border-gray-100 space-y-4">
                      <div>
                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-1">
                          Chủ đề soạn câu hỏi
                        </label>
                        <input 
                          type="text"
                          value={aiTopic}
                          onChange={(e) => setAiTopic(e.target.value)}
                          placeholder="Ví dụ: Thẻ nhớ, Trí tuệ AI"
                          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl font-bold text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-1">
                          Khung tuổi mục tiêu
                        </label>
                        <select 
                          value={aiDifficulty}
                          onChange={(e) => setAiDifficulty(e.target.value)}
                          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl font-bold text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="easy">Giai đoạn Dễ (Lớp 1 - Lớp 2)</option>
                          <option value="medium">Giai đoạn Vừa (Lớp 3 - Lớp 4)</option>
                          <option value="hard">Giai đoạn Thử Thách (Lớp 5)</option>
                        </select>
                      </div>

                      <button 
                        disabled={aiQuizLoading}
                        onClick={handleGenerateAIQuiz}
                        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm tracking-wide shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {aiQuizLoading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Đang nhờ Trợ lý AI...
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-4 h-4" /> SOẠN CÂU HỎI TỰ ĐỘNG
                          </>
                        )}
                      </button>
                    </div>

                    {/* Output right */}
                    <div className="lg:col-span-8 border-2 border-dashed border-gray-200 rounded-3xl p-5 min-h-[250px] flex flex-col justify-between bg-[#FDFEFE]">
                      
                      {!generatedQuizzes && !aiQuizLoading && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center py-8 text-gray-400">
                          <span className="text-5xl select-none mb-3">📝</span>
                          <h4 className="font-extrabold text-sm text-gray-500">Chưa có câu đố nào được tạo</h4>
                          <p className="text-[11px] font-bold max-w-xs leading-relaxed mt-1">
                            Chọn chủ đề ở thanh trái rồi nhấn Soạn để bắt đầu kết nối trực tiếp với máy phân tích AI sư phạm nhé!
                          </p>
                        </div>
                      )}

                      {aiQuizLoading && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center py-8 space-y-3">
                          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-xs font-black text-indigo-700 font-lexend">
                            Robo-Mio đang lục lọi giáo trình để phát thảo cấu trúc câu hỏi...
                          </p>
                        </div>
                      )}

                      {generatedQuizzes && !aiQuizLoading && (
                        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                          <h4 className="font-black text-xs text-indigo-800 uppercase tracking-widest border-b border-gray-100 pb-2">
                            ✅ ĐÃ TẠO THÀNH CÔNG BỘ CÂU ĐỐ CHO BÉ:
                          </h4>
                          {generatedQuizzes.map((quiz, i) => (
                            <div key={i} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2">
                              <h5 className="font-black text-xs text-indigo-900">
                                Câu {i+1}: {quiz.questionText}
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {quiz.options.map(opt => (
                                  <div 
                                    key={opt.id}
                                    className={`p-2.5 rounded-xl border text-xs font-bold ${
                                      opt.id === quiz.correctAnswer 
                                        ? "bg-emerald-50 border-brand-green text-emerald-800" 
                                        : "bg-white border-gray-200"
                                    }`}
                                  >
                                    <strong>{opt.id}.</strong> {opt.text}
                                  </div>
                                ))}
                              </div>
                              <span className="block text-[10px] text-gray-400 bg-white p-2 rounded-lg border italic">
                                <strong>Mio lý giải:</strong> {quiz.explanation}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {generatedQuizzes && !aiQuizLoading && (
                        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <span className="text-[11px] font-black text-emerald-600">
                            ✓ Đề thi thử nghiệm thành công!
                          </span>
                          <button 
                            onClick={handleApplyGeneratedQuiz}
                            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow hover:bg-emerald-600 transition-all flex items-center justify-center gap-1.5"
                          >
                            🚀 NẠP TRỰC TIẾP CHO HỌC SINH CHƠI
                          </button>
                        </div>
                      )}

                    </div>

                  </div>

                </div>
              )}

              {/* TOOL B: GENERATE AI FILM SCRIPT */}
              {activeTeacherTool === "script" && (
                <div className="space-y-4">
                  <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 flex items-start gap-3">
                    <Clapperboard className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-xs font-bold text-amber-900 leading-relaxed">
                      <strong>Soạn Kịch bản hoạt họa:</strong> Giáo viên chỉ cần nhập chủ đề giảng dạy. Trợ lý AI sẽ phác thảo 2 sân bấu hoạt ảnh hoành tráng bao gồm mô tả phân cảnh, hội thoại vui nhộn giữa Bi & Mio, kèm theo <strong>Prompt tiếng Anh chu đáo</strong> để thầy cô sao chép tự thiết kế ảnh hoạt hình cực dễ!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    
                    {/* Inputs */}
                    <div className="lg:col-span-4 bg-gray-50/50 p-4 rounded-3xl border border-gray-100 space-y-4">
                      <div>
                        <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-1">
                          Chủ đề phim hoạt ảnh
                        </label>
                        <input 
                          type="text"
                          value={aiScriptTopic}
                          onChange={(e) => setAiScriptTopic(e.target.value)}
                          placeholder="Ví dụ: Bản tin mạng Internet, Phím Escape"
                          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl font-bold text-xs focus:border-amber-500 focus:outline-none"
                        />
                      </div>

                      <button 
                        disabled={aiScriptLoading}
                        onClick={handleGenerateScript}
                        className="w-full py-4 rounded-2xl bg-[#FFBE0B] text-brand-charcoal font-black text-sm tracking-wide kids-shadow-yellow hover:translate-y-[-2px] hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                      >
                        {aiScriptLoading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-brand-charcoal border-t-transparent rounded-full animate-spin"></div>
                            Vở kịch đang soạn...
                          </>
                        ) : (
                          <>
                            <Clapperboard className="w-4 h-4 text-brand-charcoal" /> VIẾT KỊCH BẢN PHIM AI
                          </>
                        )}
                      </button>
                    </div>

                    {/* Results screen */}
                    <div className="lg:col-span-8 border-2 border-dashed border-gray-200 rounded-3xl p-5 min-h-[250px] flex flex-col justify-between bg-[#FDFEFE]">
                      
                      {!generatedScript && !aiScriptLoading && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center py-8 text-gray-400">
                          <span className="text-5xl select-none mb-3">🎬</span>
                          <h4 className="font-extrabold text-sm text-gray-500">Chưa có kịch bản hoạt hình</h4>
                          <p className="text-[11px] font-bold max-w-xs leading-relaxed mt-1">
                            Hãy nhập đề tài lồng ghép sư phạm và bấm tạo kịch bản, AI sẽ phác thảo phân vai sinh động!
                          </p>
                        </div>
                      )}

                      {aiScriptLoading && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center py-8 space-y-3">
                          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-xs font-black text-amber-700 font-lexend">
                            Đạo diễn AI đang sắp xếp bối cảnh và lời thoại cho Bi & Mio...
                          </p>
                        </div>
                      )}

                      {generatedScript && !aiScriptLoading && (
                        <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                          <h4 className="font-black text-xs text-amber-800 uppercase tracking-widest border-b border-gray-100 pb-2">
                            🎬 PHÁT THẢO PHÂN CẢNH SOẠN BỞI AI:
                          </h4>
                          <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-100 text-xs text-amber-900 font-black">
                            CHỦ ĐỀ LỒNG GHÉP: {generatedScript.topic.toUpperCase()}
                          </div>
                          {generatedScript.scenes.map((scene, index) => (
                            <div key={index} className="bg-white p-4 rounded-2xl border-l-4 border-amber-400 shadow-sm space-y-2">
                              <span className="text-xs font-black text-amber-600 block">
                                Phân cảnh {scene.scene_number}
                              </span>
                              <p className="text-xs text-gray-400 italic">
                                <strong>Mô tả sân khấu:</strong> {scene.description}
                              </p>
                              <div className="p-3 bg-amber-50/20 rounded-xl border border-amber-100 text-xs font-extrabold text-brand-charcoal">
                                🗣️ Lời thoại nhân vật: {scene.dialogue}
                              </div>
                              <p className="text-[11px] text-gray-400">
                                🎙️ <strong>Lồng tiếng (Giọng nói):</strong> {scene.voice_over}
                              </p>
                              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                                <span className="text-[9px] font-black text-indigo-500 block mb-1">
                                  🖼️ PROMPT CHẠY AI TẠO ẢNH PHONG CÁCH PIXAR:
                                </span>
                                <code className="text-[10px] text-gray-500 font-mono select-all block break-all whitespace-pre-wrap">
                                  {scene.image_generation_prompt}
                                </code>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    </div>

                  </div>

                </div>
              )}

            </div>

          </section>
        )}

        {/* ==================================== 3. PARENT MODULE ==================================== */}
        {currentRole === "parent" && (
          <section id="parent-main-module" className="space-y-6">
            
            {/* Banner info */}
            <div className="bg-gradient-to-r from-teal-600 to-emerald-700 p-6 rounded-4xl text-white shadow-md relative overflow-hidden">
              <div className="relative z-10 space-y-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                  ĐỒNG HÀNH & BẢO VỆ CON TRẺ 👪
                </span>
                <h2 className="text-2xl md:text-3xl font-black font-lexend">Cổng Giám Sát Của Bố Mẹ</h2>
                <p className="text-white/80 text-xs md:text-sm font-bold max-w-xl">
                  Bố mẹ có thể thiết lập hàng rào thời gian xem khoa học, xem chi tiết biểu đồ nhật ký bài học Tin học của bé, và gửi báo cáo kết quả sang nhóm chat Zalo.
                </p>
              </div>
              <span className="absolute right-4 bottom-0 text-[160px] opacity-15 pointer-events-none select-none">
                👪
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left: weekly monitor activity */}
              <div className="lg:col-span-8 bg-white p-5 md:p-6 rounded-4xl border-2 border-gray-100 shadow-sm space-y-6">
                
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="font-black text-sm md:text-base text-emerald-800 font-lexend">
                    📊 Biểu Đồ Thời Gian Xem Màn Hình Tuần
                  </h3>
                  <span className="text-[11px] font-extrabold text-gray-400">
                    Bé Minh Khôi: Lớp 3A
                  </span>
                </div>

                {/* Handcrafted responsive beautiful bar charts */}
                <div className="space-y-4">
                  
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Thứ Hai (25 Phút)
                    </div>
                    <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: "50%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Thứ Ba (35 Phút)
                    </div>
                    <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: "70%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Thứ Tư (10 Phút)
                    </div>
                    <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: "20%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Thứ Năm (Hôm nay: {screenLimitMinutes} Phút)
                    </div>
                    <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                      <div className="bg-brand-blue h-full rounded-full transition-all" style={{ width: `${Math.min(100, (screenLimitMinutes / 60) * 100)}%` }}></div>
                    </div>
                  </div>

                </div>

                {/* Brief metric grid */}
                <div className="grid grid-cols-3 gap-4 text-center bg-gray-50 p-4 rounded-3xl border border-gray-100">
                  <div>
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Đã Học Trọn</span>
                    <h4 className="text-lg md:text-xl font-black text-brand-charcoal mt-0.5">4 Bài</h4>
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Đã Làm Quizzes</span>
                    <h4 className="text-lg md:text-xl font-black text-brand-charcoal mt-0.5">{lessons[0].quizzes.length + 2} Câu</h4>
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">Năng lực tích điểm</span>
                    <h4 className="text-lg md:text-xl font-black text-brand-charcoal mt-0.5">{studentExp} EXP</h4>
                  </div>
                </div>

              </div>

              {/* Right: adjustable setting with limit sliders and Copy report for Zalo */}
              <div className="lg:col-span-4 bg-white p-5 md:p-6 rounded-4xl border-2 border-gray-100 shadow-sm flex flex-col justify-between gap-6">
                
                <div className="space-y-4">
                  <h3 className="font-black text-sm text-emerald-800 pb-3 border-b border-gray-100 flex items-center gap-2 font-lexend">
                    <Settings className="w-4 h-4 text-emerald-600 animate-spin" /> Giới Hạn Máy Lên Mắt Trẻ
                  </h3>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                      Thời lượng xem tối đa hằng ngày
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="range"
                        min="15"
                        max="60"
                        step="5"
                        value={screenLimitMinutes}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setScreenLimitMinutes(val);
                          showToast(`Đã điều chỉnh tối đa thời gian xem: ${val} phút!`, "info");
                        }}
                        className="flex-grow accent-emerald-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
                      />
                      <span className="font-black text-xs text-white bg-emerald-600 px-3 py-1.5 rounded-xl">
                        {screenLimitMinutes} Phút
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border">
                    <div>
                      <h4 className="text-xs font-black text-brand-charcoal">Khóa nghỉ mắt tự động</h4>
                      <p className="text-[10px] text-gray-400 font-bold mt-0.5">Tự xả mỏi mắt khi hết giờ quy định</p>
                    </div>
                    <input 
                      type="checkbox" 
                      defaultChecked 
                      className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                      onChange={(e) => showToast(e.target.checked ? "Khóa màn hình tự động bật." : "Đã hủy tính năng khóa an toàn.", "info")}
                    />
                  </div>

                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleShareParentReport}
                    className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-black text-sm tracking-wide shadow-md hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 kids-shadow-green hover:translate-y-[-2px] transition-all"
                  >
                    <Share2 className="w-4 h-4" /> BÁO CÁO THÀNH TÍCH QUA ZALO
                  </button>
                  <p className="text-[10px] font-black text-gray-400 text-center leading-relaxed">
                    Bản tóm tắt tự động tính toán điểm số & sao chép vào khay để bố mẹ dán (Paste) gửi nhóm chat gia đình.
                  </p>
                </div>

              </div>

            </div>

          </section>
        )}

      </main>

      {/* FOOTER RAILS */}
      <footer className="bg-brand-charcoal text-gray-400 text-center py-6 border-t-4 border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 space-y-1 select-none">
          <p className="text-sm font-extrabold text-white">
            &copy; 2026 Tin Học Hoạt Hình AI. Giải pháp Giáo dục EdTech Tiên phong.
          </p>
          <p className="text-xs font-bold text-gray-500">
            Ứng dụng xây dựng trên bối cảnh tương tác học tập an toàn cho học sinh tiểu học Việt Nam.
          </p>
        </div>
      </footer>

    </div>
  );
}
