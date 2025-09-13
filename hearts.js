/* كود مستقل لإنشاء قلوب متحركة
   الصق هذا داخل <script> ... </script> قبل إغلاق </body>
   أو احفظه كـ hearts.js ثم ربطه بصفحتك
*/
(function () {
  // ننتظر DOM ليكون جاهزاً لو كُتب في <head>
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    // إعدادات سريعة
    const CONFIG = {
      interval: 350,         // كل كم مللي ثانية يُخلق قلب جديد
      maxHearts: 25,         // أقصى عدد قلوب موجودة في DOM
      colors: ['#ff6b6b', '#ff9aa2', '#ffb7c5', '#ff4d6d','#ff8fab'],
      minSize: 14,           // px
      maxSize: 44,           // px
      riseTimeMin: 3000,     // مللي ثانية
      riseTimeMax: 7000
    };

    // إضافة ستايل للقلوب والأنيميشن
    const style = document.createElement('style');
    style.textContent = `
      .fh-container { position: fixed; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; z-index:9999; }
      .fh-heart {
        position: absolute;
        pointer-events: none;
        transform: translate(-50%, 0);
        will-change: transform, opacity;
        user-select: none;
        font-family: serif;
        line-height: 1;
      }
      @keyframes fh-rise {
        0% { transform: translate(-50%, 0) scale(0.9); opacity: 1; }
        80% { opacity: 1; }
        100% { transform: translate(-50%, -120vh) scale(1.0); opacity: 0; }
      }
    `;
    document.head.appendChild(style);

    // حاوية القلوب
    const container = document.createElement('div');
    container.className = 'fh-container';
    document.body.appendChild(container);

    // دالة مساعدة للأرقام العشوائية
    function rand(min, max) {
      return Math.random() * (max - min) + min;
    }

    // إنشاء قلب واحد
    function createHeart() {
      // تنظيف لو عدد القلوب زاد
      const existing = container.querySelectorAll('.fh-heart');
      if (existing.length >= CONFIG.maxHearts) {
        existing[0].remove();
      }

      const el = document.createElement('div');
      el.className = 'fh-heart';
      const size = Math.round(rand(CONFIG.minSize, CONFIG.maxSize));
      const color = CONFIG.colors[Math.floor(rand(0, CONFIG.colors.length))];
      const left = Math.round(rand(0, window.innerWidth));
      const delay = rand(0, 400); // تأخير طفيف لعدم التماثل
      const duration = Math.round(rand(CONFIG.riseTimeMin, CONFIG.riseTimeMax));

      el.style.left = left + 'px';
      el.style.bottom = '-20px';
      el.style.fontSize = size + 'px';
      el.style.color = color;
      el.style.opacity = '0.98';
      el.style.transform = 'translate(-50%,0) rotate(' + Math.round(rand(-20, 20)) + 'deg)';
      el.style.animation = `fh-rise ${duration}ms linear ${delay}ms forwards`;
      // محتوى القلب (يمكن تغييره لصور أو SVG لو رغبت)
      el.textContent = '❤';

      // حركة أفقية طفيفة باستخدام transition عبر transform بعد إضافة العنصر
      container.appendChild(el);

      // نضيف حركة أفقية عشوائية بواسطة rAF لتأثير متموج خفيف أثناء الصعود
      const start = performance.now();
      const drift = rand(-80, 80);
      function frame(now) {
        const t = (now - start) / duration; // 0..1
        if (t >= 1) {
          // بعد انتهاء الأنيميشن نزيل العنصر
          if (el && el.parentNode) el.remove();
          return;
        }
        // منحنى تسريع بسيط
        const eased = 1 - Math.pow(1 - t, 1.4);
        const xShift = drift * Math.sin(eased * Math.PI);
        el.style.transform = `translate(calc(-50% + ${xShift}px), 0) rotate(${(eased * 30 - 15).toFixed(2)}deg)`;
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);

      // تأمين إزالة العنصر بعد مدة آمنة (fallback)
      setTimeout(() => { if (el && el.parentNode) el.remove(); }, duration + delay + 1000);
    }

    // بدء الإطلاق
    const timer = setInterval(createHeart, CONFIG.interval);

    // واجهة بسيطة لو أردت التحكم من الكونسول
    window.floatingHearts = {
      stop: () => clearInterval(timer),
      spawn: createHeart,
      config: CONFIG
    };
  }
})();
