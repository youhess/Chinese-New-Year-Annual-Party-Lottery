import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import * as XLSX from "xlsx";
import {
  Trophy,
  Gift,
  Medal,
  PartyPopper,
  RotateCcw,
  Settings,
  X,
  Upload,
  FileSpreadsheet,
} from "lucide-react";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import grand from "./assets/grand.png";
import first from "./assets/first.png";
import second from "./assets/second.png";
import third from "./assets/third.png";
import lucky from "./assets/lucky.png";

import background from "./assets/background.jpg";
import itembadge from "./assets/items.png";
import winnerlist from "./assets/winnerlist.png";
import controller from "./assets/controller.png";
import prizedisplay from "./assets/prizedisplay.png";
import horse1 from "./assets/horse1.png";
import horse2 from "./assets/horse2.png";
import horse3 from "./assets/horse3.png";
import horse4 from "./assets/horse4.png";
import horse5 from "./assets/horse5.png";
import participantsXlsx from "./static/participants.xlsx";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const extractParticipantsFromRows = (rows) => {
  const names = rows
    .map((row) => {
      const keys = Object.keys(row);
      const nameKey = keys.find((k) => /name|姓名/i.test(k));
      if (nameKey) return row[nameKey];
      return Object.values(row)[0];
    })
    .filter((n) => n && String(n).trim() !== "")
    .map(String);
  return names;
};

const parseParticipantsFromArrayBuffer = (arrayBuffer) => {
  const wb = XLSX.read(arrayBuffer, { type: "array" });
  const wsname = wb.SheetNames[0];
  if (!wsname) return [];
  const ws = wb.Sheets[wsname];
  const data = XLSX.utils.sheet_to_json(ws);
  return extractParticipantsFromRows(data);
};

// -----------------------------------------------------------------------------
// Type Definitions & Constants
// -----------------------------------------------------------------------------

const INITIAL_PRIZES = [
  {
    id: "fourth",
    label: "幸运奖",
    count: 30,
    icon: PartyPopper,
    color: "text-pink-300",
    imgSrc: lucky,
    description: "年会定制礼盒",
  },
  {
    id: "third",
    label: "三等奖",
    count: 10,
    icon: Gift,
    color: "text-pink-300",
    imgSrc: third,
    description: "品牌无线蓝牙耳机",
  },
  {
    id: "second",
    label: "二等奖",
    count: 3,
    icon: Gift,
    color: "text-orange-300",
    imgSrc: second,
    description: "品牌平板电脑",
  },
  {
    id: "first",
    label: "一等奖",
    count: 1,
    icon: Gift,
    color: "text-yellow-200",
    imgSrc: first,
    description: "品牌智能手机",
  },
  {
    id: "grand",
    label: "神秘大奖",
    count: 1,
    icon: Trophy,
    color: "text-yellow-300",
    imgSrc: grand,
    description: "品牌笔记本电脑",
  },
];

const TOTAL_NUMBERS = 500;
const BATCH_DRAW_BY_PRIZE_ID = {
  second: 10,
  third: 10,
  fourth: 10,
};

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------

const Button = ({ children, onClick, disabled, className, active }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative  text-2xl font-bold rounded-full transition-all duration-75 uppercase tracking-wider select-none",
        "bg-cny-gold hover:bg-yellow-300 text-red-900 border-b-4 border-cny-gold-dark",
        "active:border-b-0 active:translate-y-1",
        disabled && "opacity-50 cursor-not-allowed filter grayscale",
        active && "border-b-0 translate-y-1 bg-yellow-400",
        className,
      )}
    >
      {children}
    </button>
  );
};

const NumberDisplay = ({
  value,
  isSpinning,
  countdown,
  isPrizeFull,
  onStartSpin,
  onStopSpin,
}) => {
  return (
    <div className="flex items-center gap-6 w-full h-full">
      <div
        className="relative w-full h-full rounded-[50px]  flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `url(${controller})`,
          backgroundSize: "102% 104%",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Countdown Overlay */}
        <AnimatePresence>
          {isSpinning && countdown !== null && countdown <= 30 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className=" absolute top-[130px] left-[490px] z-20 text-cny-gold font-bold font-mono text-2xl drop-shadow-md flex items-center gap-2"
            >
              <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse" />
              <div className="text-3xl">{countdown}s</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="popLayout">
          <motion.div
            key={value}
            initial={{ y: 20, x: -100, opacity: 0, scale: 0.5 }}
            animate={{ y: 0, x: -130, opacity: 1, scale: 1 }}
            exit={{ y: -20, x: -100, opacity: 0, scale: 0.5 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
            className={cn(
              " font-black tracking-widest z-10 text-transparent bg-gradient-to-b bg-clip-text from-[#f34e07] to-[#8b0101]",
              typeof value === "string" && value.length > 3
                ? "text-6xl break-all px-4 text-center leading-tight"
                : "text-9xl",
              isSpinning
                ? "blur-sm"
                : "blur-none scale-110 drop-shadow-[0_10px_0_rgba(90,0,0,0.95)] drop-shadow-[0_18px_18px_rgba(0,0,0,0.35)] [-webkit-text-stroke:1px_rgba(255,255,255,0.95)]",
            )}
          >
            {String(value)}
          </motion.div>
        </AnimatePresence>

        {/* Status Text when spinning and long wait */}
        {isSpinning && countdown > 10 && (
          <div className="absolute bottom-7 left-0 w-full text-center text-red-200/50 text-sm font-medium tracking-widest z-20">
            正在开奖中...
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-6 items-center">
          <Button
            onClick={onStartSpin}
            disabled={isPrizeFull}
            className="bg-transparent w-[80px] h-[80px] text-1xl absolute bottom-14 left-1/2 translate-x-[11rem] -translate-y-[2.8rem] border-b-0  hover:bg-black/10 active:-translate-y-[2.8rem] active:border-b-0 active:bg-black/20"
          >
            {/* {isPrizeFull ? "结" : "开"} */}
          </Button>

          <Button
            onClick={onStopSpin}
            disabled={isPrizeFull}
            className=" bg-transparent w-[80px] h-[80px] text-1xl absolute bottom-14 left-1/2 translate-x-[18.5rem] -translate-y-[2.8rem] border-b-0 hover:bg-black/10 active:-translate-y-[2.8rem] active:border-b-0 active:bg-black/20"
            active
          ></Button>
        </div>

        <div className=" absolute bottom-[59px] left-[215px] w-full text-center text-sm font-medium tracking-widest z-20">
          <span className="bg-gradient-to-b from-[#fefae2] to-[#f7d087] bg-clip-text text-transparent text-sm font-bold drop-shadow-[0_0_6px_rgba(255,215,0,0.35)] border-[#f7d087]/50 shadow-[0_0_15px_rgba(...)]">
            开始抽奖
          </span>
        </div>
      </div>
    </div>
  );
};

const PrizeSelector = ({ prizes, currentPrizeId, onChange, winners }) => {
  return (
    <div className="flex justify-between  gap-4 mb-6 z-10 relative w-full">
      {prizes.map((prize) => {
        const winnerCount = winners[prize.id]?.length || 0;
        const isFull = winnerCount >= prize.count;
        const isActive = currentPrizeId === prize.id;

        return (
          <button
            key={prize.id}
            onClick={() => onChange(prize.id)}
            className={cn(
              "flex flex-col overflow-hidden min-w-[120px]  min-h-[120px]  rounded-lg border-[1px] transition-all bg-cover bg-center",
              "shadow-[inset_0_0_12px_rgba(0,0,0,0.35)]",
              isActive
                ? "border-[#FFD700] ring-1 ring-[#FFD700]/80 shadow-[0_6px_18px_rgba(0,0,0,0.35)] "
                : "border-[#c58a1e]",
              isFull && "opacity-70 grayscale",
            )}
            style={{
              backgroundImage: `url(${itembadge})`,
              backgroundSize: "112% 112%",
              backgroundPosition: "50% 40%",
              backgroundRepeat: "no-repeat",
            }}
          >
            {/* 上半部分：奖项名称 */}
            <div className="w-full  text-center px-3 py-5 ">
              <span className=" [-webkit-text-stroke:0.05px_white] text-transparent bg-gradient-to-b bg-clip-text from-[#f34e07] to-[#8b0101] font-extrabold text-3xl tracking-wide drop-shadow-[0_0_6px_rgba(166,11,11,0.35)]">
                {prize.label}
              </span>
            </div>

            {/* 下半部分：数量 */}
            <div className="w-full  text-center px-3 py-2">
              <span className="text-[#fdf5e3] font-black text-3xl tracking-wide">
                {winnerCount}/{prize.count}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

const WinnerList = ({ prizes, winners, currentPrizeId }) => {
  // Flatten latest winners first usually, but showing by category is better
  const allWinners = Object.entries(winners).flatMap(([prizeId, list]) =>
    list.map((num) => ({ prizeId, num })),
  );

  // Or just show current category winners
  const currentList = winners[currentPrizeId] || [];

  return (
    <div
      className="w-full h-full mt-6 z-10"
      style={{
        backgroundImage: `url(${winnerlist})`,
        backgroundSize: "102% 104%",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="rounded-2xl  overflow-hidden">
        <div className="px-6 py-3 pt-6 flex justify-center w-full">
          <h3 className=" bg-gradient-to-b from-[#fefae2] to-[#f7d087] bg-clip-text text-transparent font-extrabold text-3xl ">
            中奖名单 ({prizes.find((p) => p.id === currentPrizeId)?.label})
          </h3>
        </div>
        <div className="p-6 pt-9 min-h-[300px]">
          <div className="flex flex-wrap gap-3 overflow-y-auto custom-scrollbar max-h-[250px]">
            <AnimatePresence>
              {currentList.length === 0 && (
                <div className="w-full text-center text-white/60 py-12 italic text-lg">
                  等待开奖...
                </div>
              )}
              {currentList.map((num) => (
                <motion.div
                  key={`${currentPrizeId}-${num}`}
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="w-24 h-24 rounded-full bg-cny-gold flex items-center justify-center border-4 border-cny-gold-dark shadow-lg overflow-hidden"
                >
                  <span
                    className={cn(
                      "text-red-900 font-bold text-center leading-none",
                      String(num).length > 3 ? "text-xs" : "text-xl",
                    )}
                  >
                    {num}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

const PrizeDisplay = ({ prizes, currentPrizeId }) => {
  const prize = prizes.find((p) => p.id === currentPrizeId);
  return (
    <div className="lg:flex flex-col gap-4 w-full h-full z-10">
      <div className="relative group flex-1">
        <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-cny-gold rounded-[20px] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
        <div
          className="relative w-full h-full bg-red-950/80 rounded-2xl border-2 border-cny-gold/50 flex flex-col items-center justify-center p-6 shadow-2xl overflow-hidden"
          style={{
            backgroundImage: `url(${prizedisplay})`,
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "105% 107%",
          }}
        >
          {/* Background Pattern */}
          <div className="absolute"></div>

          {/* <prize.icon
            className={cn(
              "w-28 h-28 mb-6 drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] transform hover:scale-110 transition-transform duration-300",
              prize.color,
            )}
          />
         */}
          <div className="bg-red-900/50 rounded-lg px-4 py-3 border border-red-700/50 backdrop-blur-sm  w-[500px] h-[320px] text-center overflow-hidden">
            <img
              src={prize.imgSrc}
              alt={prize.label}
              className="mx-auto rounded-lg w-full h-full object-contain"
            />
          </div>
          <h3 className="mr-[330px] text-transparent bg-gradient-to-b from-[#f34e07] to-[#8b0101] bg-clip-text text-transparent font-extrabold text-5xl mt-4 [-webkit-text-stroke:0.1px_#fff] ">
            {prize.label}
          </h3>
        </div>
      </div>

      {/* Instruction / Note */}
      {/* <div className="bg-red-950/40 rounded-xl p-4 border border-red-500/20 text-center shadow-inner flex-shrink-0">
        <p className="text-2xl font-medium text-red-200 leading-relaxed h-16 flex items-center justify-center">
          🎁 {prize.description} 🎁
        </p>
      </div> */}
    </div>
  );
};

const SettingsModal = ({
  isOpen,
  onClose,
  prizes,
  autoStopDuration,
  participants,
  windowScale,
  onSave,
}) => {
  const [localPrizes, setLocalPrizes] = useState(prizes);
  const [localDuration, setLocalDuration] = useState(autoStopDuration);
  const [localParticipants, setLocalParticipants] = useState(
    participants || [],
  );
  const modalScale = windowScale > 0 ? 1 / windowScale : 1;

  useEffect(() => {
    if (isOpen) {
      setLocalPrizes(prizes);
      setLocalDuration(autoStopDuration);
      setLocalParticipants(participants || []);
    }
  }, [isOpen, prizes, autoStopDuration, participants]);

  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const arrayBuffer = evt.target.result;
        const names = parseParticipantsFromArrayBuffer(arrayBuffer);
        if (names.length > 0) {
          // Convert to strings
          setLocalParticipants(names);
          alert(`成功导入 ${names.length} 名参与者！`);
        } else {
          alert("未找到有效数据，请确保Excel包含内容。");
        }
      } catch (err) {
        console.error(err);
        alert("文件解析失败，请检查格式。");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleCountChange = (id, newCount) => {
    setLocalPrizes((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, count: parseInt(newCount, 10) || 0 } : p,
      ),
    );
  };

  const handleDescriptionChange = (id, newDesc) => {
    setLocalPrizes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, description: newDesc } : p)),
    );
  };

  const handleImageChange = (id, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalPrizes((prev) =>
          prev.map((p) => (p.id === id ? { ...p, imgSrc: reader.result } : p)),
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSave(localPrizes, localDuration, localParticipants);
  };

  if (!isOpen) return null;

  return (
    <div
      className=" fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
      style={{ transform: `scale(${modalScale})`, transformOrigin: "center" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-5xl bg-red-950 border-4 border-cny-gold rounded-3xl shadow-2xl p-8 flex flex-col max-h-[90vh]"
      >
        <div className="flex justify-between items-center mb-6 border-b border-red-800 pb-4">
          <h2 className="text-3xl font-serif font-black text-cny-gold flex items-center gap-3">
            <Settings className="w-8 h-8" />
            参数配置
          </h2>
          <button
            onClick={onClose}
            className="text-red-300 hover:text-white transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
          {/* Global Settings */}
          <div className="bg-red-900/40 p-5 rounded-2xl border border-red-800/50 flex flex-col gap-4">
            <h3 className="text-xl font-bold text-red-100 flex items-center gap-2">
              系统设置
            </h3>
            <div className="flex items-center gap-4">
              <label className="text-red-300 whitespace-nowrap w-24">
                自动停止时间
              </label>
              <div className="h-16 w-[1px] bg-red-800/50 mx-2"></div>
              <input
                type="number"
                min="0"
                value={localDuration}
                onChange={(e) =>
                  setLocalDuration(
                    Math.max(0, parseInt(e.target.value, 10) || 0),
                  )
                }
                className="w-32 bg-red-950 border border-red-700 rounded-lg px-4 py-2 text-xl text-yellow-400 font-mono focus:outline-none focus:border-cny-gold focus:ring-1 focus:ring-cny-gold transition-all"
              />
              <span className="text-gray-400 text-sm">(设置 0 为手动停止)</span>
            </div>
          </div>

          <div className="bg-red-900/40 p-5 rounded-2xl border border-red-800/50 flex flex-col gap-4 mt-4">
            <h3 className="text-xl font-bold text-red-100 flex items-center gap-2">
              数据导入
            </h3>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 flex items-center gap-4">
                <span className="text-red-300">
                  当前参与者:{" "}
                  <span className="text-cny-gold font-mono text-xl">
                    {localParticipants.length > 0
                      ? `${localParticipants.length} 人`
                      : "默认数字 (1-500)"}
                  </span>
                </span>
                {localParticipants.length > 0 && (
                  <button
                    onClick={() => setLocalParticipants([])}
                    className="text-sm text-red-400 hover:text-red-200 underline"
                  >
                    清除数据
                  </button>
                )}
              </div>

              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  className="hidden"
                  onChange={handleExcelUpload}
                />
                <div className="flex items-center gap-2 px-4 py-2 bg-red-950 border border-cny-gold/50 rounded-lg hover:bg-red-900 transition-colors text-cny-gold">
                  <FileSpreadsheet className="w-5 h-5" />
                  <span>导入Excel名单</span>
                </div>
              </label>
            </div>
            <p className="text-xs text-red-400/60 pl-1">
              支持 .xlsx, .xls 格式。请确保列名包含 "name" 或
              "姓名"，或者直接读取第一列。
            </p>
          </div>

          <div className="h-[1px] bg-red-800/50 my-4"></div>

          {localPrizes.map((prize) => (
            <div
              key={prize.id}
              className="bg-red-900/40 p-5 rounded-2xl border border-red-800/50 flex gap-6 items-center hover:bg-red-900/60 transition-colors"
            >
              <div className="flex flex-col items-center gap-2 w-24 flex-shrink-0">
                <prize.icon className={cn("w-10 h-10", prize.color)} />
                <span className="font-bold text-lg">{prize.label}</span>
              </div>

              <div className="h-16 w-[1px] bg-red-800/50 mx-2"></div>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-red-300 font-medium">
                    奖品数量
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={prize.count}
                    onChange={(e) =>
                      handleCountChange(prize.id, e.target.value)
                    }
                    className="w-full bg-red-950 border border-red-700 rounded-lg px-4 py-2 text-xl text-yellow-400 font-mono focus:outline-none focus:border-cny-gold focus:ring-1 focus:ring-cny-gold transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-red-300 font-medium">
                    奖品描述
                  </label>
                  <input
                    type="text"
                    value={prize.description}
                    onChange={(e) =>
                      handleDescriptionChange(prize.id, e.target.value)
                    }
                    className="w-full bg-red-950 border border-red-700 rounded-lg px-4 py-2 text-xl text-yellow-400 font-mono focus:outline-none focus:border-cny-gold focus:ring-1 focus:ring-cny-gold transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-red-300 font-medium">
                    奖品图片
                  </label>
                  <div className="flex items-center gap-4">
                    <img
                      src={prize.imgSrc}
                      alt={prize.label}
                      className="w-12 h-12 object-cover rounded-md border border-red-600 bg-red-950"
                    />
                    <label className="cursor-pointer flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageChange(prize.id, e.target.files[0])
                        }
                      />
                      <div className="flex items-center justify-center gap-2 px-3 py-2 border border-red-600 border-dashed rounded-lg hover:bg-red-900/50 transition-colors group">
                        <Upload className="w-4 h-4 text-red-400 group-hover:text-cny-gold" />
                        <span className="text-sm text-red-400 group-hover:text-cny-gold">
                          更换图片
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end gap-4 pt-4 border-t border-red-800">
          <Button
            onClick={onClose}
            className="bg-transparent border-2 border-red-800 text-red-300 hover:bg-red-900/50 hover:text-white text-lg px-6 h-12 box-border border-b-2 active:translate-y-0 active:border-b-2"
          >
            取消
          </Button>
          <Button onClick={handleSave} className="text-lg px-8 h-12">
            保存配置
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Main Application
// -----------------------------------------------------------------------------

export default function App() {
  const [windowScale, setWindowScale] = useState(1);
  const revealSlots = [
    { left: 35, top: 38 },
    { left: 45, top: 38 },
    { left: 55, top: 38 },
    { left: 65, top: 38 },
    { left: 75, top: 38 },
    { left: 35, top: 58 },
    { left: 45, top: 58 },
    { left: 55, top: 58 },
    { left: 65, top: 58 },
    { left: 75, top: 58 },
  ];

  useEffect(() => {
    const handleResize = () => {
      const scaleX = window.innerWidth / 7087;
      const scaleY = window.innerHeight / 2363;
      setWindowScale(Math.min(scaleX, scaleY));
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load initial state from localStorage or use defaults
  const [prizes, setPrizes] = useState(() => {
    try {
      const saved = localStorage.getItem("lottery_prizes");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge icons back since they are not serializable
        return parsed.map((p) => ({
          ...p,
          icon:
            INITIAL_PRIZES.find((ip) => ip.id === p.id)?.icon ||
            INITIAL_PRIZES[0].icon,
        }));
      }
    } catch (e) {
      console.error("Failed to load prizes", e);
    }
    return INITIAL_PRIZES;
  });

  const [autoStopDuration, setAutoStopDuration] = useState(() => {
    try {
      const saved = localStorage.getItem("lottery_autoStop");
      return saved !== null ? JSON.parse(saved) : 30;
    } catch {
      return 30;
    }
  });

  const [winners, setWinners] = useState(() => {
    try {
      const saved = localStorage.getItem("lottery_winners");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load winners", e);
    }
    return INITIAL_PRIZES.reduce((acc, p) => ({ ...acc, [p.id]: [] }), {});
  });

  const [currentPrizeId, setCurrentPrizeId] = useState(() => {
    return localStorage.getItem("lottery_currentPrizeId") || "grand";
  });

  const [participants, setParticipants] = useState(() => {
    try {
      const saved = localStorage.getItem("lottery_participants");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load participants", e);
    }
    return [];
  });

  useEffect(() => {
    if (participants.length > 0) return;
    const loadDefaultParticipants = async () => {
      try {
        const resp = await fetch(participantsXlsx);
        const arrayBuffer = await resp.arrayBuffer();
        const names = parseParticipantsFromArrayBuffer(arrayBuffer);
        if (names.length > 0) {
          setParticipants(names);
          setcurrValue(888);
        }
      } catch (e) {
        console.error("Failed to load default participants:", e);
      }
    };
    loadDefaultParticipants();
  }, []);

  const [countdown, setCountdown] = useState(null);
  const [availableNumbers, setAvailableNumbers] = useState([]);
  const [currValue, setcurrValue] = useState(888); // Initial lucky number
  const [isSpinning, setIsSpinning] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRevealOpen, setIsRevealOpen] = useState(false);
  const [revealNumbers, setRevealNumbers] = useState([]);
  const [revealPrizeLabel, setRevealPrizeLabel] = useState("");

  const timerRef = useRef(null);
  const audioContextProcessed = useRef(false);
  // Panel Layout Configuration
  const panels = {
    left: { w: 1500, h: 1150 },
    center: { w: 2650, h: 1150 },
    right: { w: 1500, h: 1150 },
  };

  // Design Dimensions (Source Size)
  const design = {
    left: { w: 700, h: 450 },
    center: { w: 930, h: 420 },
    right: { w: 600, h: 450 },
  };

  const getScale = (d, p) => Math.min(p.w / d.w, p.h / d.h);

  const leftPanelScale = getScale(design.left, panels.left);
  const centerPanelScale = getScale(design.center, panels.center);
  const rightPanelScale = getScale(design.right, panels.right);

  // Persistence Effects
  useEffect(() => {
    try {
      localStorage.setItem("lottery_prizes", JSON.stringify(prizes));
    } catch (e) {
      console.error("Failed to save prizes to storage:", e);
    }
  }, [prizes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "lottery_autoStop",
        JSON.stringify(autoStopDuration),
      );
    } catch (e) {
      console.error("Failed to save autoStopDuration:", e);
    }
  }, [autoStopDuration]);

  useEffect(() => {
    try {
      localStorage.setItem("lottery_currentPrizeId", currentPrizeId);
    } catch (e) {
      console.error("Failed to save currentPrizeId:", e);
    }
  }, [currentPrizeId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "lottery_participants",
        JSON.stringify(participants),
      );
    } catch (e) {
      console.error("Failed to save participants:", e);
    }
  }, [participants]);

  useEffect(() => {
    try {
      localStorage.setItem("lottery_winners", JSON.stringify(winners));
    } catch (e) {
      console.error("Failed to save winners:", e);
    }

    // Recalculate available numbers whenever winners change (including on mount)
    const allWonNumbers = new Set(Object.values(winners).flat());

    let sourceData;
    if (participants.length > 0) {
      sourceData = participants;
    } else {
      sourceData = Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1);
    }

    const remaining = sourceData.filter((n) => !allWonNumbers.has(n));
    setAvailableNumbers(remaining);
  }, [winners, participants]);

  // Check if current prize pool is full
  const currentPrizeConfig = prizes.find((p) => p.id === currentPrizeId);
  const isPrizeFull =
    (winners[currentPrizeId]?.length || 0) >= (currentPrizeConfig?.count || 0);

  useEffect(() => {
    setIsRevealOpen(false);
    setcurrValue(888);
  }, [currentPrizeId]);

  useEffect(() => {
    if (!isRevealOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsRevealOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRevealOpen]);

  // Sound effects (Simulated visuals for now, could add Audio)

  const stopSpin = () => {
    if (!timerRef.current) return;

    clearInterval(timerRef.current);
    timerRef.current = null;

    setCountdown(null);

    if (availableNumbers.length === 0) {
      setIsSpinning(false);
      return;
    }

    const desiredBatch = BATCH_DRAW_BY_PRIZE_ID[currentPrizeId] ?? 1;
    const slotsLeft =
      (currentPrizeConfig?.count || 0) - (winners[currentPrizeId]?.length || 0);
    const drawCount = Math.min(
      desiredBatch,
      slotsLeft,
      availableNumbers.length,
    );
    if (drawCount <= 0) {
      setIsSpinning(false);
      return;
    }

    const newPool = [...availableNumbers];
    const picked = [];
    for (let i = 0; i < drawCount; i++) {
      const idx = Math.floor(Math.random() * newPool.length);
      picked.push(newPool[idx]);
      newPool.splice(idx, 1);
    }

    setcurrValue(picked[0]);
    setIsSpinning(false);
    setAvailableNumbers(newPool);

    setWinners((prev) => ({
      ...prev,
      [currentPrizeId]: [...picked, ...(prev[currentPrizeId] || [])],
    }));

    if (picked.length > 1) {
      setRevealNumbers(picked);
      setRevealPrizeLabel(currentPrizeConfig?.label || "");
      setIsRevealOpen(true);
    }

    triggerConfetti();
  };

  const startSpin = () => {
    if (isSpinning) return;
    if (isRevealOpen) setIsRevealOpen(false);
    if (isPrizeFull) {
      alert("该奖项名额已满，请切换奖项！");
      return;
    }
    if (availableNumbers.length === 0) {
      alert("所有号码/名单已抽完！");
      return;
    }

    setIsSpinning(true);

    if (autoStopDuration > 0) {
      setCountdown(autoStopDuration);
    } else {
      setCountdown(null);
    }

    // Fast loop
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * availableNumbers.length);
      setcurrValue(availableNumbers[randomIndex]);
    }, 50);
  };

  useEffect(() => {
    if (!isSpinning || countdown === null) return;

    if (countdown <= 0) {
      stopSpin();
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [isSpinning, countdown]);

  const triggerConfetti = () => {
    const duration = 1000;
    const end = Date.now() + duration;

    const baseWidth = 7087;
    const baseHeight = 2363;
    const scaleX = window.innerWidth / baseWidth;
    const scaleY = window.innerHeight / baseHeight;
    const scale = Math.min(scaleX, scaleY);
    const scaledWidth = baseWidth * scale;
    const scaledHeight = baseHeight * scale;
    const offsetX = (window.innerWidth - scaledWidth) / 2;
    const offsetY = (window.innerHeight - scaledHeight) / 2;
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const effectScale = clamp(scale, 0.7, 1.3);
    const particleCount = Math.max(3, Math.round(5 * effectScale));
    const scalar = 3 * effectScale;
    const fastVelocity = 180 * effectScale;
    const slowVelocity = 120 * effectScale;
    const originY = clamp((offsetY + scaledHeight) / window.innerHeight, 0, 1);
    const originX = (ratio) =>
      clamp((offsetX + scaledWidth * ratio) / window.innerWidth, 0, 1);

    (function frame() {
      confetti({
        particleCount,
        angle: 60,
        spread: 90,
        startVelocity: fastVelocity,
        scalar,
        origin: { x: originX(0), y: originY },
        colors: ["#FFD700", "#E60012", "#FFFFFF", "#00D1FF", "#9B5DE5"],
      });
      confetti({
        particleCount,
        angle: 90,
        spread: 90,
        startVelocity: slowVelocity,
        scalar,
        origin: { x: originX(0.4), y: originY },
        colors: ["#FFD700", "#E60012", "#FFFFFF", "#00D1FF", "#9B5DE5"],
      });
      confetti({
        particleCount,
        angle: 90,
        spread: 90,
        startVelocity: slowVelocity,
        scalar,
        origin: { x: originX(0.6), y: originY },
        colors: ["#FFD700", "#E60012", "#FFFFFF", "#00D1FF", "#9B5DE5"],
      });
      confetti({
        particleCount,
        angle: 120,
        spread: 90,
        startVelocity: fastVelocity,
        scalar,
        origin: { x: originX(1), y: originY },
        colors: ["#FFD700", "#E60012", "#FFFFFF", "#00D1FF", "#9B5DE5"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };

  const resetAll = () => {
    if (window.confirm("确定要重置所有抽奖数据吗？(不包含导入的名单)")) {
      setWinners(prizes.reduce((acc, p) => ({ ...acc, [p.id]: [] }), {}));
      const sourceData =
        participants.length > 0
          ? participants
          : Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1);
      setAvailableNumbers(sourceData);
      setcurrValue(888);
    }
  };

  const exportWinners = () => {
    const rows = [];

    prizes.forEach((prize) => {
      const list = winners[prize.id] || [];
      list.forEach((winner, idx) => {
        rows.push({
          奖项: prize.label,
          序号: idx + 1,
          "中奖号码/姓名": String(winner),
        });
      });
    });

    if (rows.length === 0) {
      alert("暂无中奖数据可导出！");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "中奖名单");

    const now = new Date();
    const pad = (num) => String(num).padStart(2, "0");
    const fileName = `winners-${now.getFullYear()}${pad(
      now.getMonth() + 1,
    )}${pad(now.getDate())}-${pad(now.getHours())}${pad(
      now.getMinutes(),
    )}${pad(now.getSeconds())}.xlsx`;

    XLSX.writeFile(wb, fileName);
  };

  const openSettings = () => {
    setIsSettingsOpen(true);
  };

  const handleSaveSettings = (newPrizes, newDuration, newParticipants) => {
    setPrizes(newPrizes);
    setAutoStopDuration(newDuration);
    if (newParticipants) {
      setParticipants(newParticipants);
      setcurrValue(888);
    }
    setIsSettingsOpen(false);
  };

  const horses = [horse1, horse2, horse3, horse4, horse5];
  const randomHorseIndex = () => Math.floor(Math.random() * horses.length) + 1;

  return (
    <div className="w-screen h-screen bg-black overflow-hidden flex items-center justify-center">
      <div
        className="relative overflow-hidden flex flex-col items-center text-white font-sans selection:bg-cny-gold selection:text-red-900 shadow-2xl origin-center flex-shrink-0"
        style={{
          width: "7087px",
          height: "2363px",
          transform: `scale(${windowScale})`,
          backgroundImage: `url(${background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay for better content readability */}
        <div className="absolute inset-0 bg-black/20 pointer-events-none" />
        {/* Global Reveal Mask (batch winners) */}
        <AnimatePresence>
          {/* isRevealOpen */}
          {isRevealOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50"
            >
              <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" />
              <div className="absolute inset-0">
                <div className="absolute top-[200px] left-1/2 -translate-x-1/2 z-50 text-cny-gold font-extrabold text-9xl tracking-widest drop-shadow-md">
                  {revealPrizeLabel
                    ? `${revealPrizeLabel} 中奖名单`
                    : "中奖名单"}
                </div>
                <button
                  type="button"
                  onClick={() => setIsRevealOpen(false)}
                  className="absolute bottom-[200px] right-1/2 translate-x-1/2 z-50 w-[200px] h-[200px] rounded-full bg-black/40 hover:bg-black/55 border border-white/20 flex items-center justify-center"
                  aria-label="关闭"
                >
                  <X className="w-[100px] h-[100px] text-white" />
                </button>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="grid grid-cols-5 gap-x-[600px] gap-y-[300px]">
                    <AnimatePresence>
                      {(revealNumbers || []).slice(0, 10).map((num, idx) => (
                        <motion.div
                          key={`${String(num)}-${idx}`}
                          initial={{
                            opacity: 0,
                            scale: 0.4,
                            y: 20,
                            filter: "blur(6px)",
                          }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            filter: "blur(0px)",
                            x: [0, -8, 8, -6, 0],
                            rotate: [0, -2, 2, -1, 0],
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.7,
                            filter: "blur(6px)",
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 18,
                            delay: idx * 0.12,
                            x: {
                              delay: idx * 0.12 + 0.18,
                              duration: 0.6,
                              ease: "easeInOut",
                            },
                            rotate: {
                              delay: idx * 0.12 + 0.18,
                              duration: 0.6,
                              ease: "easeInOut",
                            },
                          }}
                        >
                          <div
                            className="w-[500px] h-[500px] relative flex items-center justify-center bg-center bg-cover"
                            style={{
                              backgroundImage: `url(${horses[randomHorseIndex() - 1]})`,
                              backgroundPositionX: "10%",
                              backgroundPositionY: "calc(50% - 30px)",
                            }}
                          >
                            <span
                              className={cn(
                                "text-cny-gold font-black text-center leading-none tracking-widest absolute bottom-[60px] left-1/2 -translate-x-1/2",
                                String(num).length > 3
                                  ? "text-6xl"
                                  : "text-7xl",
                              )}
                            >
                              {num}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Settings Modal */}
        <AnimatePresence>
          {isSettingsOpen && (
            <SettingsModal
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
              prizes={prizes}
              autoStopDuration={autoStopDuration}
              participants={participants}
              windowScale={windowScale}
              onSave={handleSaveSettings}
            />
          )}
        </AnimatePresence>
        {/* Main Content */}
        <div className="flex items-center w-full flex-1 px-8 md:px-12 lg:px-16">
          {/* Left Panel: Prize Selector */}
          <div
            className="flex-shrink-0 flex-1 flex items-center justify-center"
            style={{
              width: `${panels.left.w}px`,
              height: `${panels.left.h}px`,
            }}
          >
            <div
              style={{
                width: `${design.left.w}px`,
                height: `${design.left.h}px`,
                transform: `scale(${leftPanelScale})`,
                transformOrigin: "center",
              }}
              className="flex flex-col justify-center items-center"
            >
              <PrizeSelector
                prizes={prizes}
                currentPrizeId={currentPrizeId}
                onChange={setCurrentPrizeId}
                winners={winners}
              />

              {/* Winner List */}
              <WinnerList
                prizes={prizes}
                winners={winners}
                currentPrizeId={currentPrizeId}
                winnerlist
              />
            </div>
          </div>
          {/* Center Panel: Lottery Machine */}
          <main
            className="flex flex-1 items-center justify-center gap-5 z-10 pb-10 flex-shrink-0"
            style={{
              width: `${panels.center.w}px`,
              height: `${panels.center.h}px`,
            }}
          >
            {/* The Machine */}
            <div
              style={{
                width: `${design.center.w}px`,
                height: `${design.center.h}px`,
                transform: `scale(${centerPanelScale})`,
                transformOrigin: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <NumberDisplay
                value={
                  Object.keys(BATCH_DRAW_BY_PRIZE_ID).includes(
                    currentPrizeId,
                  ) && !isSpinning
                    ? 888
                    : currValue
                }
                isSpinning={isSpinning}
                countdown={countdown}
                isPrizeFull={isPrizeFull}
                onStartSpin={startSpin}
                onStopSpin={stopSpin}
              />
            </div>
          </main>
          {/* Right Panel: Prize Image Display */}
          <div
            className=" flex items-center justify-center flex-1"
            style={{
              width: `${panels.right.w}px`,
              height: `${panels.right.h}px`,
            }}
          >
            <div
              style={{
                width: `${design.right.w}px`,
                height: `${design.right.h}px`,
                transform: `scale(${rightPanelScale})`,
                transformOrigin: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PrizeDisplay prizes={prizes} currentPrizeId={currentPrizeId} />
            </div>
          </div>
        </div>
        {/* Footer Reset Tool */}
        <div className="absolute bottom-4 right-4 z-50 flex gap-4">
          <Button
            onClick={resetAll}
            className="w-16 h-16 text-2xl bg-red-600 text-white border-red-800 hover:bg-red-500 flex justify-center items-center p-0 "
            title="重置所有抽奖数据"
          >
            <RotateCcw className="w-6 h-6 text-cny-gold" />
          </Button>
          <Button
            onClick={exportWinners}
            className="w-16 h-16 text-2xl bg-red-600 text-white border-red-800 hover:bg-red-500 flex justify-center items-center p-0 "
            title="导出中奖名单"
          >
            <FileSpreadsheet className="w-6 h-6 text-cny-gold" />
          </Button>
          <Button
            onClick={openSettings}
            className="w-16 h-16 text-2xl bg-red-600 text-white border-red-800 hover:bg-red-500 flex justify-center items-center p-0 "
            title="调整参数配置"
          >
            <Settings className="w-6 h-6 text-cny-gold" />
          </Button>
        </div>
      </div>
    </div>
  );
}
