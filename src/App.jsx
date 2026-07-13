import { useEffect, useMemo, useRef, useState } from "react";
import heatWavesTrack from "./assets/heat-waves.mp3";
import whaleSummer from "./assets/whale-summer-invitation.png";

const activityOptions = [
  {
    value: "drink",
    label: "喝一杯",
    note: "你知道好像身体里酒精含量有5%，人会变的不一样",
  },
  {
    value: "fun",
    label: "出去找点乐子",
    note: "我们可以先把我吃过的好吃的吃一遍 不过你想吃我吃过的难吃的我也可以哈哈哈",
  },
];

const foodOptions = [
  { value: "seafood", label: "海鲜", note: "吹着风，吃一点海的味道" },
  { value: "japanese", label: "日料", note: "安静坐下来，慢慢吃" },
  { value: "hotpot", label: "火锅", note: "热热闹闹地聊很久" },
  { value: "barbecue", label: "烧烤", note: "把夏夜留给烟火气" },
  { value: "thai", label: "泰国菜", note: "酸甜辣，一口就到热带" },
  { value: "guizhou", label: "贵州菜", note: "酸辣开胃，越吃越上头" },
  { value: "sichuan", label: "川菜", note: "麻辣一点，聊天也热一点" },
  { value: "hunan", label: "湘菜", note: "香辣下饭，痛快吃一顿" },
  { value: "anhui", label: "徽菜", note: "慢火重味，安静吃点特别的" },
  { value: "yunnan", label: "云南菜", note: "菌子、香草和山野的味道" },
];

const stepProgress = {
  activity: "01 / 04",
  food: "02 / 04",
  datetime: "03 / 04",
  review: "04 / 04",
};

const shanghaiFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function getShanghaiInputValue(date) {
  const parts = Object.fromEntries(
    shanghaiFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

function toShanghaiDate(value) {
  if (!value) return null;
  return new Date(`${value}:00+08:00`);
}

function formatSelectedTime(value) {
  const date = toShanghaiDate(value);
  if (!date || Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "long",
    day: "numeric",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function App() {
  const audioRef = useRef(null);
  const musicEnabledRef = useRef(true);
  const dialogRef = useRef(null);
  const reopenRef = useRef(null);
  const previewStep = import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get("preview")
    : null;
  const [hasIntroduced, setHasIntroduced] = useState(previewStep === "success");
  const [modalOpen, setModalOpen] = useState(previewStep === "success");
  const [step, setStep] = useState(previewStep === "success" ? "success" : "intro");
  const [activity, setActivity] = useState("");
  const [food, setFood] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [timeError, setTimeError] = useState("");
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const formId = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim();
  const minimumDateTime = useMemo(
    () => {
      const quarterHour = 15 * 60 * 1000;
      const nextQuarter = Math.ceil((Date.now() + 60_000) / quarterHour) * quarterHour;
      return getShanghaiInputValue(new Date(nextQuarter));
    },
    [],
  );

  const activityLabel =
    activityOptions.find((option) => option.value === activity)?.label ?? "";
  const foodLabel = foodOptions.find((option) => option.value === food)?.label ?? "";
  const formattedDateTime = formatSelectedTime(dateTime);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    audio.volume = 0.28;

    const syncMusicState = () => setMusicPlaying(!audio.paused);
    const unlockEvents = ["pointerdown", "click", "keydown", "touchend"];
    const removeUnlockListeners = () => {
      unlockEvents.forEach((eventName) => {
        window.removeEventListener(eventName, unlockAudio);
      });
    };
    const tryToPlay = async () => {
      if (!musicEnabledRef.current) return;
      try {
        await audio.play();
        removeUnlockListeners();
      } catch {
        setMusicPlaying(false);
      }
    };
    const unlockAudio = (event) => {
      if (event.target instanceof Element && event.target.closest(".music-toggle")) {
        return;
      }
      void tryToPlay();
    };

    audio.addEventListener("play", syncMusicState);
    audio.addEventListener("pause", syncMusicState);
    audio.addEventListener("error", syncMusicState);
    unlockEvents.forEach((eventName) => {
      window.addEventListener(eventName, unlockAudio, { passive: true });
    });
    void tryToPlay();

    return () => {
      removeUnlockListeners();
      audio.removeEventListener("play", syncMusicState);
      audio.removeEventListener("pause", syncMusicState);
      audio.removeEventListener("error", syncMusicState);
    };
  }, []);

  useEffect(() => {
    if (previewStep === "success") return undefined;
    const timer = window.setTimeout(() => {
      setHasIntroduced(true);
      setModalOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [previewStep]);

  useEffect(() => {
    const onPointerMove = (event) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      document.documentElement.style.setProperty("--look-x", x.toFixed(3));
      document.documentElement.style.setProperty("--look-y", y.toFixed(3));
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    if (!modalOpen) return undefined;

    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });

    const onKeyDown = (event) => {
      if (event.key === "Escape" && submitStatus !== "submitting") {
        setModalOpen(false);
      }

      if (event.key === "Tab") {
        const focusable = Array.from(
          dialogRef.current?.querySelectorAll(
            "button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex='-1'])",
          ) ?? [],
        );
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === dialogRef.current)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last || document.activeElement === dialogRef.current)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.classList.add("dialog-is-open");
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("dialog-is-open");
    };
  }, [modalOpen, step, submitStatus]);

  useEffect(() => {
    if (modalOpen || !hasIntroduced) return undefined;
    const frame = window.requestAnimationFrame(() => reopenRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [hasIntroduced, modalOpen]);

  const chooseActivity = (value) => {
    setActivity(value);
    setFood("");
    setSubmitError("");
    setStep(value === "drink" ? "datetime" : "food");
  };

  const chooseFood = (value) => {
    setFood(value);
    setSubmitError("");
    setStep("datetime");
  };

  const continueWithTime = () => {
    const selected = toShanghaiDate(dateTime);
    if (!selected || Number.isNaN(selected.getTime())) {
      setTimeError("先选一个我们都可以期待的时间。 ");
      return;
    }

    if (selected.getTime() <= Date.now()) {
      setTimeError("这个时间已经过去了，换一个未来的时刻吧。 ");
      return;
    }

    setTimeError("");
    setSubmitError("");
    setStep("review");
  };

  const goBack = () => {
    if (submitStatus === "submitting") return;
    setSubmitError("");
    if (step === "activity") setStep("intro");
    if (step === "food") setStep("activity");
    if (step === "datetime") setStep(activity === "drink" ? "activity" : "food");
    if (step === "review") setStep("datetime");
  };

  const resetInvitation = () => {
    setStep("intro");
    setActivity("");
    setFood("");
    setDateTime("");
    setTimeError("");
    setSubmitError("");
    setSubmitStatus("idle");
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextEnabled = !musicEnabledRef.current;
    musicEnabledRef.current = nextEnabled;
    setMusicEnabled(nextEnabled);

    if (!nextEnabled) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
    } catch {
      setMusicPlaying(false);
    }
  };

  const musicToggle = (
    <button
      className="music-toggle"
      type="button"
      aria-pressed={musicEnabled}
      aria-label={musicEnabled ? "背景音乐已开启，点击关闭" : "背景音乐已关闭，点击播放"}
      data-playing={musicPlaying ? "true" : "false"}
      onClick={toggleMusic}
    >
      MUSIC {musicEnabled ? "ON" : "OFF"}
    </button>
  );

  const submitInvitation = async () => {
    if (submitStatus === "submitting") return;

    if (!formId) {
      setSubmitStatus("error");
      setSubmitError(
        "还差最后一步：请先配置 Formspree form ID。你的选择已经完整保留。",
      );
      return;
    }

    const summary =
      activity === "drink"
        ? `${activityLabel} · ${formattedDateTime}`
        : `${activityLabel} · ${foodLabel} · ${formattedDateTime}`;

    setSubmitStatus("submitting");
    setSubmitError("");

    try {
      const response = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: "新的夏日邀请回复",
          activity: activityLabel,
          food: foodLabel || "未选择",
          dateTime,
          timezone: "Asia/Shanghai",
          submittedAt: new Date().toISOString(),
          summary,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const message = result?.errors?.map((error) => error.message).join("；");
        throw new Error(message || "发送没有成功，请稍后再试。 ");
      }

      setSubmitStatus("success");
      setStep("success");
    } catch (error) {
      setSubmitStatus("error");
      setSubmitError(error instanceof Error ? error.message : "发送没有成功，请稍后再试。 ");
    }
  };

  const renderStep = () => {
    if (step === "intro") {
      return (
        <div className="step-panel intro-panel">
          <p className="korean-kicker">
            <span lang="ko">여름의 한 장면</span>
            <span className="kicker-divider" aria-hidden="true">
              ·
            </span>
            <span className="kicker-zh" lang="zh-CN">
              夏日的一幕
            </span>
          </p>
          <h1 id="dialog-title">
            <span className="intro-title-ko" lang="ko">
              다른 색깔도 한번 보고 싶어요?
            </span>
            <span className="intro-title-zh" lang="zh-CN">
              想看看不一样的颜色吗？
            </span>
          </h1>
          <button
            className="primary-button"
            type="button"
            data-autofocus
            onClick={() => setStep("activity")}
          >
            <span className="intro-cta-ko" lang="ko">
              네, 보고 싶어요
            </span>
            <span className="intro-cta-zh" lang="zh-CN">
              是的，想看看
            </span>
          </button>
        </div>
      );
    }

    if (step === "activity") {
      return (
        <div className="step-panel">
          <p className="step-kicker">下雨站着笑</p>
          <h2 id="dialog-title">今年夏天颜色应该不一样一点</h2>
          <div className="choice-list">
            {activityOptions.map((option, index) => (
              <button
                className="choice-button"
                type="button"
                key={option.value}
                data-autofocus={index === 0 ? true : undefined}
                onClick={() => chooseActivity(option.value)}
              >
                <span>{option.label}</span>
                <small>{option.note}</small>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (step === "food") {
      return (
        <div className="step-panel">
          <p className="step-kicker">先从一顿好吃的开始</p>
          <h2 id="dialog-title">今晚想把胃口交给哪一种？</h2>
          <div className="food-grid">
            {foodOptions.map((option, index) => (
              <button
                className="food-button"
                type="button"
                key={option.value}
                data-autofocus={index === 0 ? true : undefined}
                onClick={() => chooseFood(option.value)}
              >
                <span>{option.label}</span>
                <small>{option.note}</small>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (step === "datetime") {
      return (
        <div className="step-panel">
          <p className="step-kicker">北京时间 · Asia / Shanghai</p>
          <h2 id="dialog-title">你为什么不笑啊</h2>
          <label className="time-field">
            <span>选择日期和时间</span>
            <input
              data-autofocus
              type="datetime-local"
              value={dateTime}
              min={minimumDateTime}
              step="900"
              onChange={(event) => {
                setDateTime(event.target.value);
                setTimeError("");
              }}
              aria-describedby={timeError ? "time-error" : undefined}
            />
          </label>
          {timeError ? (
            <p className="form-message is-error" id="time-error" role="alert">
              {timeError}
            </p>
          ) : null}
          <button className="primary-button" type="button" onClick={continueWithTime}>
            继续
          </button>
        </div>
      );
    }

    if (step === "review") {
      return (
        <div className="step-panel review-panel">
          <p className="step-kicker">最后看一眼</p>
          <h2 id="dialog-title">就这样，把那天变成我们的计划。</h2>
          <dl className="summary-list">
            <div>
              <dt>想做的事</dt>
              <dd>{activityLabel}</dd>
            </div>
            {foodLabel ? (
              <div>
                <dt>想吃的</dt>
                <dd>{foodLabel}</dd>
              </div>
            ) : null}
            <div>
              <dt>时间</dt>
              <dd>{formattedDateTime}</dd>
            </div>
          </dl>
          {submitError ? (
            <p className="form-message is-error" role="alert">
              {submitError}
            </p>
          ) : null}
          <button
            className="primary-button"
            type="button"
            data-autofocus
            disabled={submitStatus === "submitting"}
            onClick={submitInvitation}
          >
            {submitStatus === "submitting" ? "正在把消息送出去…" : "就这个时间"}
          </button>
        </div>
      );
    }

    return (
      <div className="step-panel success-panel">
        <p className="success-mark" aria-hidden="true">
          OK
        </p>
        <h2 id="dialog-title" lang="ko">
          이제부터는 저한테 맡겨 주세요. 만날 날을 정말 기대하고 있을게요.
        </h2>
        <button
          className="secondary-button"
          type="button"
          data-autofocus
          onClick={resetInvitation}
          lang="ko"
        >
          다시 보기
        </button>
      </div>
    );
  };

  return (
    <main className="invitation-shell">
      <audio
        ref={audioRef}
        src={heatWavesTrack}
        autoPlay
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      <div className="ocean-frame" aria-hidden="true">
        <img src={whaleSummer} alt="" />
        <div className="ocean-light" />
      </div>

      {!modalOpen && hasIntroduced ? (
        <>
          <div className="music-toggle-outside">{musicToggle}</div>
          <button
            className="reopen-button"
            type="button"
            ref={reopenRef}
            onClick={() => setModalOpen(true)}
            lang="ko"
          >
            다시 보기
          </button>
        </>
      ) : null}

      {modalOpen ? (
        <div className="dialog-layer">
          <section
            className="invitation-dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            tabIndex="-1"
          >
            <div className="dialog-toolbar">
              {stepProgress[step] ? <span>{stepProgress[step]}</span> : <span />}
              <div className="dialog-actions">
                {musicToggle}
                <button
                  className="close-button"
                  type="button"
                  disabled={submitStatus === "submitting"}
                  onClick={() => setModalOpen(false)}
                  lang={step === "intro" || step === "success" ? "ko" : "zh-CN"}
                >
                  {step === "intro" || step === "success" ? "닫기" : "关闭"}
                </button>
              </div>
            </div>

            {renderStep()}

            {stepProgress[step] && step !== "activity" ? (
              <button
                className="back-button"
                type="button"
                disabled={submitStatus === "submitting"}
                onClick={goBack}
              >
                返回上一步
              </button>
            ) : null}
            {step === "activity" ? (
              <button
                className="back-button"
                type="button"
                disabled={submitStatus === "submitting"}
                onClick={goBack}
              >
                返回
              </button>
            ) : null}
          </section>
        </div>
      ) : null}
    </main>
  );
}
