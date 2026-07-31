import React, { useState, useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import { Download, Mail, Phone, MapPin, RotateCcw, Check, ChevronDown, Video } from 'lucide-react';

export default function App() {
  const [toastMessage, setToastMessage] = useState('');
  
  // 滚动显现及当前激活板块状态管理
  const [honorsVisible, setHonorsVisible] = useState(false);
  const honorsRef = useRef(null);
  const experienceRef = useRef(null);
  const heroRef = useRef(null);

  const [activeSection, setActiveSection] = useState('hero');

  const [timelineVisibleStates, setTimelineVisibleStates] = useState({});
  const timelineItemRefs = useRef([]);

  // 页面自由缩放比例
  const [pageScale, setPageScale] = useState(1);

  // 悬停置顶的激活索引
  const [activeFolderIndex, setActiveFolderIndex] = useState(null);

  const sceneRef = useRef(null);
  const engineRef = useRef(null);
  const bodiesRef = useRef([]);

  // Toast 提示
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 1800);
  };

  // 剪贴板复制
  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label}已复制：${text}`);
    }).catch(() => {
      showToast(`复制失败，请手动复制`);
    });
  };

  // 锚点平滑滚动
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  // 监听滚轮缩放
  useEffect(() => {
    const handleWheel = (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        setPageScale(prev => {
          const next = prev - e.deltaY * 0.001;
          return Math.min(Math.max(next, 0.5), 2.0);
        });
      }
    };
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  // 精准监听各版块位置，实时联动右侧导航高亮
  useEffect(() => {
    const handleScroll = () => {
      const heroEl = heroRef.current;
      const honorsEl = honorsRef.current;
      const expEl = experienceRef.current;

      if (!heroEl || !honorsEl || !expEl) return;

      const expRect = expEl.getBoundingClientRect();
      const honorsRect = honorsEl.getBoundingClientRect();

      // 当“个人经历”顶部进入视口上方 40% 区域时，高亮 3
      if (expRect.top <= window.innerHeight * 0.4) {
        setActiveSection('experience');
      } 
      // 当“荣誉&证书”顶部进入视口上方 50% 区域时，高亮 2
      else if (honorsRect.top <= window.innerHeight * 0.5) {
        setActiveSection('honors');
      } 
      // 否则高亮 1 (首页)
      else {
        setActiveSection('hero');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // 初始化执行一次
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 监听“HONORS & CERTIFICATES”版块滚动显示
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHonorsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    if (honorsRef.current) {
      observer.observe(honorsRef.current);
    }
    return () => observer.disconnect();
  }, []);

  // 监听“EXPERIENCE & PROJECTS”每一项时间轴卡片的滚动显示
  useEffect(() => {
    const observers = [];
    timelineItemRefs.current.forEach((el, index) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          setTimelineVisibleStates(prev => ({
            ...prev,
            [index]: entry.isIntersecting
          }));
        },
        { threshold: 0.2 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach(obs => obs.disconnect());
    };
  }, []);

  // 色调方案
  const customColors = [
    "#5DC3AB", "#F36B2E", "#FEAA21", "#FFDE32", "#C4E7E5", "#ECE8D1", "#1C4C94", "#2D7CEF", "#19244E"
  ];

  // 积木数据
  const textBlocks = [
    { text: "硬核技术底座", size: 32 },
    { text: "高可用架构", size: 26 },
    { text: "战略咨询", size: 30 },
    { text: "衍生品", size: 32 },
    { text: "多币种资金管理", size: 24 },
    { text: "全球视野", size: 30 },
    { text: "股票", size: 24 },
    { text: "金融科技", size: 24 },
    { text: "PMP管理认证", size: 28 },
    { text: "机器学习", size: 26 },
    { text: "六西格玛黑带", size: 22 },
    { text: "敏捷开发", size: 22 }
  ];

  // 重置积木
  const handleManualReset = () => {
    if (!engineRef.current) return;
    const width = window.innerWidth;

    bodiesRef.current.forEach((body, index) => {
      Matter.Sleeping.set(body, false);
      const x = Math.random() * (width - 400) + 200;
      const y = 60 + (index % 12) * 35;
      Matter.Body.setPosition(body, { x, y });
      Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: Math.random() * 2 });
      Matter.Body.setAngle(body, (Math.random() - 0.5) * 1.2);
    });
  };

  // 初始化 Matter.js
  useEffect(() => {
    let render, runner, animFrameId;

    animFrameId = requestAnimationFrame(() => {
      const container = sceneRef.current;
      if (!container) return;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const navHeight = 70;

      const Engine = Matter.Engine,
            Render = Matter.Render,
            Runner = Matter.Runner,
            Bodies = Matter.Bodies,
            Composite = Matter.Composite,
            Mouse = Matter.Mouse,
            MouseConstraint = Matter.MouseConstraint;

      const engine = Engine.create({
        gravity: { x: 0, y: 1.2 },
        enableSleeping: true 
      });
      engineRef.current = engine;

      const pixelRatio = window.devicePixelRatio || 2;

      render = Render.create({
        element: container,
        engine: engine,
        options: {
          width: width,
          height: height,
          wireframes: false,
          background: 'transparent',
          showSleeping: false,
          pixelRatio: pixelRatio
        }
      });

      Render.run(render);
      runner = Runner.create();
      Runner.run(runner, engine);

      const wallThick = 500;
      const wallOptions = { isStatic: true, restitution: 0.1, friction: 0.9, render: { fillStyle: 'transparent' } };
      
      const groundOffset = 80;
      const ground = Bodies.rectangle(width / 2, height - groundOffset + wallThick / 2, width * 2, wallThick, wallOptions);
      const ceiling = Bodies.rectangle(width / 2, navHeight - wallThick / 2, width * 2, wallThick, wallOptions);
      const leftWall = Bodies.rectangle(-wallThick / 2, height / 2, wallThick, height * 2, wallOptions);
      const rightWall = Bodies.rectangle(width + wallThick / 2, height / 2, wallThick, height * 2, wallOptions);

      Composite.add(engine.world, [ground, ceiling, leftWall, rightWall]);

      const allBodies = [];

      textBlocks.forEach((tb, i) => {
        const textWidth = tb.text.length * (tb.size * 0.95);
        const textHeight = tb.size * 1.15;

        const x = Math.random() * (width - 400) + 200;
        const y = navHeight + 60 + i * 40;
        const textColor = customColors[i % customColors.length];

        const textBody = Bodies.rectangle(x, y, textWidth, textHeight, {
          restitution: 0.1,
          friction: 0.8,
          frictionStatic: 1.0,
          density: 0.005,
          sleepThreshold: 15,
          render: { fillStyle: 'transparent' },
          customData: { type: 'text', text: tb.text, size: tb.size, color: textColor }
        });

        Matter.Body.setAngle(textBody, (Math.random() - 0.5) * 0.8);
        allBodies.push(textBody);
      });

      const stickCount = 10;
      const stickColor = "#2E5AA7";

      for (let i = 0; i < stickCount; i++) {
        const x = Math.random() * (width - 300) + 150;
        const y = navHeight + 50 + i * 30;
        
        const stickWidth = Math.random() * 180 + 100;
        const stickHeight = Math.random() * 6 + 8;

        const stickBody = Bodies.rectangle(x, y, stickWidth, stickHeight, {
          chamfer: { radius: stickHeight / 2 },
          restitution: 0.1,
          friction: 0.8,
          frictionStatic: 1.0,
          density: 0.004,
          sleepThreshold: 15,
          render: { fillStyle: stickColor }, 
          customData: { type: 'stick' }
        });

        Matter.Body.setAngle(stickBody, (Math.random() - 0.5) * 1.4);
        allBodies.push(stickBody);
      }

      bodiesRef.current = allBodies;
      Composite.add(engine.world, allBodies);

      const mouse = Mouse.create(render.canvas);
      const mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
          stiffness: 0.2,
          render: { visible: false }
        }
      });
      Composite.add(engine.world, mouseConstraint);
      render.mouse = mouse;

      Matter.Events.on(render, 'afterRender', () => {
        const context = render.context;
        allBodies.forEach((body) => {
          if (body.customData && body.customData.type === 'text') {
            const { text, size, color } = body.customData;
            context.save();
            context.translate(body.position.x, body.position.y);
            context.rotate(body.angle);

            context.font = `900 ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
            context.fillStyle = color;
            context.textAlign = 'center';
            context.textBaseline = 'middle';

            context.fillText(text, 0, 0);
            context.restore();
          }
        });
      });

      const handleResize = () => {
        if (!container || !render) return;
        const newWidth = window.innerWidth;
        const newHeight = window.innerHeight;
        
        render.canvas.width = newWidth;
        render.canvas.height = newHeight;

        Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight - groundOffset + wallThick / 2 });
        Matter.Body.setPosition(rightWall, { x: newWidth + wallThick / 2, y: newHeight / 2 });
      };
      window.addEventListener('resize', handleResize);
    });

    return () => {
      cancelAnimationFrame(animFrameId);
      if (render) Render.stop(render);
      if (runner) Runner.stop(runner);
      if (engineRef.current) {
        Composite.clear(engineRef.current.world);
        Engine.clear(engineRef.current);
      }
    };
  }, []);
  
  // 履历数据
  const timelineData = [
    {
      year: "2026",
      fullDate: "2026.05 - 2026.06",
      title: "自研量化投研系统",
      subtitle: "个人量化交易与对冲分析平台",
      tag: "量化投研 / Quantitative Strategy",
      desc: "自研多因子机器学习美股选股策略，覆盖数据接入、建模回测、绩效归因全流程，搭建 30+ 基础因子；个股收益预测准确率 70%，相对标普 500 实现 8% 年化超额收益。",
      isVideo: true,
      videoUrl: "/mqQuant.mp4"
    },
    {
      year: "2026",
      fullDate: "2026.01 - 2026.04",
      title: "海外企业战略咨询",
      subtitle: "McGill Consulting Lab x Juniper Consulting",
      tag: "战略咨询 / Consulting",
      noteText: "Consulting",
      desc: "助力加拿大食品企业 Les Fermes PB 破解经营难题。拆分高低溢价客群与差异化赛道，输出可落地的长效经营方案。",
      isVideo: false,
      images: ["/consult2.jpg", "/consult3.jpg", "/consult4.jpg", "/consult5.jpg", "/consult1.jpg"]
    },
    {
      year: "2025",
      fullDate: "2025.09 - 2027.05",
      title: "麦吉尔大学 (McGill)",
      subtitle: "工商管理硕士（全球制造与供应链管理）",
      tag: "麦吉尔大学 / McGill",
      noteText: "McGill",
      desc: "QS排名 #30 | GPA 3.87/4.0 | 获 MMM Graduate Award。主修产品设计、AI商业决策、公司财务、投资组合与营销管理。",
      isVideo: false,
      images: ["/mcgill2.jpg", "/mcgill3.jpg", "/mcgill4.jpg","/mcgill5.jpg", "/mcgill1.jpg"]
    },
    {
      year: "2021",
      fullDate: "2021.08 - 2025.07",
      title: "恒生电子 · 资管事业部",
      subtitle: "境内外交易一体化平台建设 | 产品研发",
      tag: "恒生电子 / Hundsun",
      noteText: "Hundsun",
      desc: "搭建多币种资金核算模型；优化跨境交易链路、构建高可用容错体系，架构重构实现订单响应毫秒级升级，0-1 落地 AI 创新场景。",
      isVideo: false,
      images: ["/hundsun2.jpg", "/hundsun3.jpg", "/hundsun4.jpg", "/hundsun5.jpg", "/hundsun1.jpg"]
    },
    {
      year: "2017",
      fullDate: "2017.09 - 2021.06",
      title: "浙江工业大学",
      subtitle: "软件工程 本科",
      tag: "浙江工业大学 / ZJUT",
      noteText: "ZJUT",
      desc: "主修机器学习、Linux 开发、数据结构、编译原理等课程，斩获国家级科创竞赛全国二等奖，相关技术落地国家电网换流站。",
      isVideo: false,
      images: ["/zjt4.jpg", "/zjt3.jpg", "/zjt2.jpg", "/zjt1.jpg"]
    }
  ];

  // 9张荣誉卡片数据
  const foldersData = [
    { title: "PMP 项目管理认证", subtitle: "Project Management Professional", tag: ".01", bgColor: "#5DC3AB", textColor: "text-[#1B365D]" },
    { title: "CSSC 六西格玛黑带认证", subtitle: "Six Sigma Black Belt", tag: ".02", bgColor: "#F36B2E", textColor: "text-[#1B365D]" },
    { title: "基金从业资格证书", subtitle: "Fund Practitioner Qualification", tag: ".03", bgColor: "#FEAA21", textColor: "text-[#1B365D]" },
    { title: "恒生电子 · 2021年度优秀员工", subtitle: "Hundsun Outstanding Employees 2021", tag: ".04", bgColor: "#FFDE32", textColor: "text-[#1B365D]" },
    { title: "恒生电子 · 2022年度优秀员工", subtitle: "Hundsun Outstanding Employees 2022", tag: ".05", bgColor: "#C4E7E5", textColor: "text-[#1B365D]" },
    { title: "第十六届“挑战杯”全国二等奖", subtitle: "The 16th 'Challenge Cup' Second Prize", tag: ".06", bgColor: "#ECE8D1", textColor: "text-[#1B365D]" },
    { title: "第十六届“挑战杯”累进创新铜奖", subtitle: "The 16th 'Challenge Cup' Bronze Award", tag: ".07", bgColor: "#1C4C94", textColor: "text-white" },
    { title: "第十一届全国大学生数学竞赛二等奖", subtitle: "National Math Competition Second Prize", tag: ".08", bgColor: "#2D7CEF", textColor: "text-white" },
    { title: "麦吉尔大学 MMM Graduate Award", subtitle: "McGill University MMM Graduate Award", tag: ".09", bgColor: "#19244E", textColor: "text-white" }
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-[#1E3A8A] font-sans flex flex-col relative items-center overflow-x-hidden">
      
      {/* 顶部标题栏（置顶，带“重置积木”按钮） */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[#FFFDF0]/90 backdrop-blur-md px-10 py-4 flex items-center justify-between border-b border-[#2E5AA7]/10">
        <span 
          onClick={() => scrollToSection('hero')} 
          className="text-xl font-black tracking-tight cursor-pointer text-[#2E5AA7]"
        >
          MUQI YANG<span className="text-[#FFA62B]">.</span>
        </span>

        <button
          onClick={handleManualReset}
          className="flex items-center gap-2 bg-[#2E5AA7] hover:bg-[#1E3A8A] text-white text-xs font-semibold px-4 py-2 rounded-full shadow transition"
        >
          <RotateCcw size={14} />
          重置积木
        </button>
      </header>

      {/* 右侧悬浮竖直导航栏 */}
      <aside className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col items-end gap-12 select-none pointer-events-auto">
        
        {/* 1. 首页 */}
        <div 
          onClick={() => scrollToSection('hero')}
          className="flex items-center gap-4 cursor-pointer group text-right"
        >
          <div className="flex flex-col items-end">
            <span className={`text-[11px] font-bold uppercase tracking-wider transition ${activeSection === 'hero' ? 'text-[#1E3A8A] font-black' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
              首页
            </span>
          </div>
          <span className={`text-5xl font-black font-mono transition group-hover:scale-105 ${activeSection === 'hero' ? 'text-[#1E3A8A]' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
            1
          </span>
        </div>

        {/* 2. 荣誉&证书 */}
        <div 
          onClick={() => scrollToSection('honors')}
          className="flex items-center gap-4 cursor-pointer group text-right"
        >
          <div className="flex flex-col items-end">
            <span className={`text-[11px] font-bold uppercase tracking-wider transition ${activeSection === 'honors' ? 'text-[#1E3A8A] font-black' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
              荣誉&证书
            </span>
          </div>
          <span className={`text-5xl font-black font-mono transition group-hover:scale-105 ${activeSection === 'honors' ? 'text-[#1E3A8A]' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
            2
          </span>
        </div>

        {/* 3. 个人经历 */}
        <div 
          onClick={() => scrollToSection('experience')}
          className="flex items-center gap-4 cursor-pointer group text-right"
        >
          <div className="flex flex-col items-end">
            <span className={`text-[11px] font-bold uppercase tracking-wider transition ${activeSection === 'experience' ? 'text-[#1E3A8A] font-black' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
              个人经历
            </span>
          </div>
          <span className={`text-5xl font-black font-mono transition group-hover:scale-105 ${activeSection === 'experience' ? 'text-[#1E3A8A]' : 'text-[#2E5AA7]/50 group-hover:text-[#1E3A8A]'}`}>
            3
          </span>
        </div>

        <div className="w-12 h-[1px] bg-[#2E5AA7]/20 my-1" />

        {/* 屏幕缩放比例显示 */}
        <div className="text-[11px] font-mono text-[#2E5AA7] font-bold opacity-75">
          {Math.round(pageScale * 100)}%
        </div>
      </aside>

      <div 
        className="flex flex-col relative w-full origin-top transition-transform duration-200"
        style={{ 
          transform: `scale(${pageScale})`,
          marginBottom: `${(pageScale - 1) * 100}%`
        }}
      >
        {/* Toast 提示 */}
        {toastMessage && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#2E5AA7] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg backdrop-blur-md flex items-center gap-2 transition-all">
            <Check size={14} className="text-[#FFA62B]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 首屏：主体内容区 */}
        <section ref={heroRef} id="hero" className="relative w-full h-screen min-h-[700px] overflow-hidden flex flex-col items-center justify-center pt-16">

          <div className="relative z-10 pointer-events-none text-center max-w-4xl px-6 space-y-6">

            <h1 className="text-4xl md:text-6xl font-black text-[#1E3A8A] tracking-tight leading-tight">
              以全球视野，构筑高可用<br className="hidden md:inline" />金融科技底座。
            </h1>

            <p className="text-[#2E5AA7]/80 font-medium text-xs md:text-sm max-w-2xl mx-auto leading-relaxed tracking-wide">
              a tech-driven engineer, a financial practitioner, and a global thinker
            </p>

            <div className="pointer-events-auto pt-2 flex flex-wrap items-center justify-center gap-4">
              <a 
                href="/resume.pdf" 
                download="简历-杨沐琪.pdf"
                className="inline-flex items-center gap-2 bg-[#2E5AA7] hover:bg-[#1E3A8A] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-md transition transform hover:-translate-y-0.5"
              >
                <Download size={14} />
                下载我的简历
              </a>

              <button 
                type="button"
                onClick={() => handleCopy("15869113961", "电话号码")}
                className="flex items-center gap-1 text-xs font-semibold text-[#2E5AA7] hover:text-[#1E3A8A] transition py-1 px-1"
              >
                <Phone size={13} className="text-[#FFA62B]" />
                <span>158-6911-3961</span>
              </button>

              <button 
                type="button"
                onClick={() => handleCopy("muqiyang57@gmail.com", "邮箱")}
                className="flex items-center gap-1 text-xs font-semibold text-[#2E5AA7] hover:text-[#1E3A8A] transition py-1 px-1"
              >
                <Mail size={13} className="text-[#FFA62B]" />
                <span>muqiyang57@gmail.com</span>
              </button>

              <button 
                type="button"
                onClick={() => handleCopy("杭州", "城市地址")}
                className="flex items-center gap-1 text-xs font-semibold text-[#2E5AA7] hover:text-[#1E3A8A] transition py-1 px-1"
              >
                <MapPin size={13} className="text-[#FFA62B]"/> 
                <span>杭州</span>
              </button>
            </div>
          </div>

          <div 
            ref={sceneRef} 
            className="absolute inset-0 w-full h-full z-0 cursor-grab active:cursor-grabbing pb-16"
          />

          <div 
            onClick={() => scrollToSection('honors')}
            className="absolute bottom-6 z-20 flex flex-col items-center cursor-pointer text-[#2E5AA7]/70 hover:text-[#1E3A8A] transition animate-bounce"
          >
            <span className="text-[10px] font-bold tracking-widest uppercase mb-0.5">向下滚动探索</span>
            <ChevronDown size={16} />
          </div>
        </section>

        {/* 内容区域 */}
        <section 
          className="relative z-20 bg-[#FFFDF0] border-t border-[#2E5AA7]/10 pt-20 pb-32 overflow-hidden w-full"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(46, 90, 167, 0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(46, 90, 167, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '24px 24px'
          }}
        >
          <div className="max-w-[1440px] mx-auto px-6 md:px-10 relative space-y-16">
            
            {/* 1. 荣誉与证书模块 */}
            <div ref={honorsRef} id="honors" className="pt-6 flex flex-col justify-center">
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* 左侧卡片区域 */}
                <div className="lg:col-span-6 relative flex flex-col items-center">
                  
                  {/* “杨沐琪/Muqi Yang”标题 */}
                  <div className="w-full max-w-[560px] mb-20 flex items-baseline gap-3 px-2">
                    <h2 className="text-4xl md:text-5xl font-black text-black tracking-tight font-serif" style={{ fontFamily: 'Georgia, serif' }}>
                      杨沐琪
                    </h2>
                    <span className="text-xl md:text-2xl font-bold text-black/60 font-serif tracking-wide" style={{ fontFamily: 'Georgia, serif' }}>
                      / Muqi Yang
                    </span>
                  </div>

                  <div className="relative w-full max-w-[580px] h-[850px] flex items-center justify-center">
                    {foldersData.map((folder, idx) => {
                      const isActive = activeFolderIndex === idx;
                      
                      const isOdd = idx % 2 === 0;
                      const baseLeftOffset = isOdd ? -42 : 42; 
                      const tabPositionStyle = isOdd ? 'left-8' : 'right-8';

                      const baseRotations = [-2.2, 1.8, -1.5, 2.2, -1.8, 1.5, -1, 2, -1.6];
                      const baseRot = baseRotations[idx % baseRotations.length];

                      let extraPushDown = 0;
                      if (activeFolderIndex !== null && idx > activeFolderIndex) {
                        extraPushDown = 110; 
                      }
                      const baseTopOffset = idx * 74; 
                      const finalTop = baseTopOffset + extraPushDown;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() => setActiveFolderIndex(idx)}
                          onMouseLeave={() => setActiveFolderIndex(null)}
                          className={`absolute rounded-2xl p-7 shadow-xl border border-black/15 transition-all duration-500 cursor-pointer w-[450px] md:w-[490px] ${
                            honorsVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-32'
                          }`}
                          style={{
                            backgroundColor: folder.bgColor,
                            top: `${finalTop}px`,
                            left: `calc(50% - 245px + ${isOdd ? baseLeftOffset - 25 : baseLeftOffset + 25}px)`,
                            zIndex: isActive ? 50 : idx + 1,
                            transitionDelay: `${idx * 0.12}s`, 
                            transform: isActive 
                              ? 'translateY(-16px) scale(1.03) rotate(0deg)' 
                              : `translateY(0) scale(1) rotate(${baseRot}deg)`,
                            boxShadow: isActive 
                              ? '0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 25px rgba(45, 124, 239, 0.4)' 
                              : '0 10px 25px -5px rgba(0, 0, 0, 0.12)'
                          }}
                        >
                          <div 
                            className={`absolute -top-7 ${tabPositionStyle} px-5 py-1.5 rounded-t-xl border-t border-x border-black/15 flex items-center justify-between min-w-[150px] shadow-sm`}
                            style={{ backgroundColor: folder.bgColor }}
                          >
                            <span className={`text-[11px] font-mono font-black uppercase tracking-wider opacity-90 ${folder.textColor}`}>
                              CERTIFICATE
                            </span>
                            <span className={`text-[11px] font-mono font-black opacity-80 ml-3 ${folder.textColor}`}>
                              {folder.tag}
                            </span>
                          </div>

                          <div className="space-y-2 pt-2">
                            <h4 className={`text-lg md:text-xl font-black tracking-tight leading-snug ${folder.textColor}`}>
                              {folder.title}
                            </h4>
                            <p className={`text-xs font-semibold opacity-90 tracking-wide font-mono ${folder.textColor}`}>
                              {folder.subtitle}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>

                {/* 右侧：肖像与 About me */}
                <div className="lg:col-span-6 flex flex-col items-center justify-start pt-16">
                  
                  <div 
                    className={`w-full max-w-[420px] flex flex-col items-center justify-center transition-all duration-1000 ease-out transform mb-6 ${
                      honorsVisible ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 translate-x-24 scale-95'
                    }`}
                  >
                    <div className="w-full aspect-[3/4] max-h-[520px] flex items-center justify-center relative">
                      <img 
                        src="/myImage.png" 
                        alt="Muqi Yang Portrait" 
                        className="w-full h-full object-contain filter drop-shadow-2xl scale-95"
                        onError={(e)=>{ e.target.src = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1000&auto=format&fit=crop&q=80"; }}
                      />
                    </div>
                  </div>

                  <div 
                    className={`w-full max-w-lg px-4 transition-all duration-1000 ease-out transform ${
                      honorsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'
                    }`}
                  >
                    <div className="mb-3 text-left">
                      <h3 className="text-3xl md:text-4xl font-black text-black tracking-tight font-serif" style={{ fontFamily: 'Georgia, serif' }}>
                        About me
                      </h3>
                    </div>

                    <p className="text-[#666666] text-base md:text-lg leading-relaxed font-normal tracking-wide text-justify">
                      麦吉尔大学商科硕士，计算机 + 金融 + 管理交叉背景，四年金融交易系统实战经验。熟悉股票及衍生品交易链路，具备扎实的编程与机器学习能力，擅长业务架构设计与落地，主导过创新产品从零到一搭建及大型系统运维，具备完整项目经验。持续钻研金融科技领域，热爱资本市场研究。
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* 2. 个人经历模块 */}
            <div ref={experienceRef} id="experience" className="pt-16 border-t border-[#2E5AA7]/20">
              {/* <div className="text-center mb-20 space-y-1">
                <h3 className="text-3xl md:text-5xl font-black text-black tracking-tight uppercase font-serif" style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif' }}>
                  EXPERIENCE & PROJECTS
                </h3>
                <p className="text-xs md:text-sm font-bold text-black uppercase tracking-widest font-serif" style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif' }}>
                  个人经历与项目实践
                </p>
              </div> */}

              <div className="space-y-24 md:space-y-40 relative z-10">
                {timelineData.map((item, idx) => {
                  const isEven = idx % 2 === 0;
                  const prevItem = idx > 0 ? timelineData[idx - 1] : null;
                  const showYearNode = !prevItem || prevItem.year !== item.year;
                  const isItemVisible = !!timelineVisibleStates[idx];

                  return (
                    <div 
                      key={idx} 
                      ref={(el) => (timelineItemRefs.current[idx] = el)}
                      className={`flex flex-col md:flex-row items-center justify-between gap-10 md:gap-20 transition-all duration-1000 ease-out transform ${
                        isItemVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-95'
                      } ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                    >
                      
                      {/* 文字描述卡片 */}
                      <div className="w-full md:w-[46%]">
                        <div className="group bg-transparent backdrop-blur-[2px] rounded-3xl p-8 md:p-10 space-y-4 relative border border-[#2E5AA7]/15 shadow-md hover:shadow-[0_0_35px_rgba(46,90,167,0.35)] transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                          
                          <div className="text-sm md:text-base font-extrabold text-[#1E3A8A] font-mono tracking-wide">
                            {item.fullDate}
                          </div>

                          <h3 className="text-2xl md:text-4xl font-black text-[#1E3A8A] tracking-tight">
                            {item.title}
                          </h3>

                          <div className="inline-block relative">
                            <span className="relative z-10 text-sm md:text-base font-bold text-[#1E3A8A] px-1.5 py-0.5">
                              {item.subtitle}
                            </span>
                            <div className="absolute inset-0 bg-[#86C5FF]/40 -rotate-1 rounded-sm z-0 transform scale-105" />
                          </div>

                          <p className="text-[#2E5AA7]/90 text-sm md:text-base leading-relaxed pt-2 font-normal">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      {/* 中间节点：显示年份 */}
                      <div className="hidden md:flex w-[8%] items-center justify-center relative">
                        {showYearNode ? (
                          <div className={`px-4 py-2 rounded-full bg-white/80 backdrop-blur-md border-2 border-[#2E5AA7] shadow-md flex items-center justify-center z-10 transition-all duration-700 delay-200 ${isItemVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
                            <span className="text-xs md:text-sm font-black text-[#1E3A8A] font-mono tracking-wider">
                              {item.year}
                            </span>
                          </div>
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full bg-[#2E5AA7]/60 z-10" />
                        )}
                      </div>

                      {/* 展示卡片：视频 / 独立隔离的 PhotoProvider 预览 */}
                      <div className="w-full md:w-[46%] flex flex-col items-center justify-center">
                        <div className="w-full bg-transparent backdrop-blur-[2px] rounded-3xl p-4 relative group flex items-center justify-center">
                          
                          {item.isVideo ? (
                            <div className={`space-y-4 w-full max-w-xl scale-125 origin-center my-12 transition-all duration-1000 delay-300 transform ${isItemVisible ? 'opacity-100 translate-x-0' : isEven ? 'opacity-0 translate-x-16' : 'opacity-0 -translate-x-16'}`}>
                              <div className="relative rounded-2xl overflow-hidden border border-white/60 bg-[#1E3A8A] aspect-video group/vid shadow-2xl">
                                <video 
                                  src={item.videoUrl} 
                                  controls 
                                  playsInline 
                                  className="w-full h-full object-cover opacity-95"
                                />
                                {/* <div className="absolute top-4 left-4 bg-[#1E3A8A]/90 text-white text-xs font-bold px-3.5 py-1.5 rounded-full backdrop-blur-md flex items-center gap-1.5 z-10 border border-white/20">
                                  <Video size={14} className="text-[#FFA62B]" />
                                  <span>DEMO 演示视频</span>
                                </div> */}
                              </div>
                              <div className="flex items-center justify-between px-2 pt-1 text-xs text-[#2E5AA7] font-medium">
                                <span className="bg-[#86C5FF]/40 backdrop-blur-sm text-[#1E3A8A] px-2.5 py-1 rounded-md font-bold">
                                  {item.tag}
                                </span>
                                <span>点击播放预览完整功能</span>
                              </div>
                            </div>
                          ) : (
                            <PhotoProvider
                              toolbarRender={({ onScale, scale, rotate, onRotate, reset, images, index }) => {
                                const isLast = index === images.length - 1;
                                return (
                                  <div className="flex items-center gap-4">
                                    {/* {isLast && (
                                      <span className="text-xs font-bold text-amber-400 bg-black/40 px-3 py-1 rounded-full backdrop-blur-md border border-amber-400/30">
                                        看到底了
                                      </span>
                                    )} */}
                                  </div>
                                );
                              }}
                              bannerVisible={true}
                              maskOpacity={0.85}
                            >
                              <div className={`space-y-4 w-full flex flex-col items-center my-10 transition-all duration-1000 delay-300 transform ${isItemVisible ? 'opacity-100 translate-x-0' : isEven ? 'opacity-0 translate-x-16' : 'opacity-0 -translate-x-16'}`}>
                                <div className="relative h-96 md:h-[420px] w-full flex items-center justify-center py-4 overflow-visible scale-125 origin-center">
                                  {item.images.map((img, imgIdx) => {
                                    const rotations = [-6, 5, -2, 4, -4];
                                    const translateXs = [-36, 40, 0, -20, 25];
                                    const translateYs = [10, -12, 16, -8, 6];
                                    const rot = rotations[imgIdx % rotations.length];
                                    const tx = translateXs[imgIdx % translateXs.length];
                                    const ty = translateYs[imgIdx % translateYs.length];

                                    return (
                                      <PhotoView key={imgIdx} src={img}>
                                        <div 
                                          className="absolute w-56 h-72 md:w-64 md:h-80 bg-white/80 backdrop-blur-md rounded-2xl p-3.5 pb-10 shadow-2xl border border-white cursor-pointer transition-all duration-500 hover:z-30 hover:scale-110 hover:rotate-0 hover:bg-white"
                                          style={{
                                            transform: `rotate(${rot}deg) translate(${tx}px, ${ty}px)`,
                                            zIndex: imgIdx + 1
                                          }}
                                        >
                                          <div className="w-full h-full rounded-xl overflow-hidden bg-[#2E5AA7]/10 border border-[#2E5AA7]/10">
                                            <img 
                                              src={img} 
                                              alt="" 
                                              className="w-full h-full object-cover"
                                              onError={(e)=>{ e.target.src = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80"; }}
                                            />
                                          </div>
                                          <div className="absolute bottom-2.5 left-4 text-[10px] font-black text-[#2E5AA7]/70 font-mono tracking-widest">
                                            {item.noteText}
                                          </div>
                                        </div>
                                      </PhotoView>
                                    );
                                  })}
                                </div>

                                <div className="flex items-center justify-between w-full max-w-md px-2 text-xs text-[#2E5AA7] font-medium pt-8">
                                  <span className="bg-transparent text-[#1E3A8A] px-3 py-1 rounded-full font-bold">
                                    {item.tag}
                                  </span>
                                  <span className="hover:text-[#1E3A8A] transition">点击照片查看</span>
                                </div>
                              </div>
                            </PhotoProvider>
                          )}

                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}