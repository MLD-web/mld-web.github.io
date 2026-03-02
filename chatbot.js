(function() {
    const WORKER_URL = "https://mld-web-chatbot.cortheygeme003.workers.dev";
    const WHATSAPP_LINK = "https://wa.link/mqakvweb";
    const BRAND_COLOR = "#ff6600";

    const chatbotHTML = `
    <div id="chatbot-widget" class="chat-widget font-sans">
        <!-- Panel -->
        <div id="chatbot-panel" class="chat-container hidden flex flex-col animate-float-up text-white">
            <!-- Header -->
            <div class="chat-header">
                <div class="chat-header-left">
                    <div class="chat-status-dot animate-pulse"></div>
                    <div>
                        <h3 class="chat-title">Asistente MLD</h3>
                        <p class="chat-subtitle uppercase tracking-widest font-bold">Partner Estratégico</p>
                    </div>
                </div>
                <button id="close-chat" class="text-gray-400 hover:text-white transition p-2">
                    <i data-lucide="x" class="w-6 h-6"></i>
                </button>
            </div>

            <!-- Messages -->
            <div id="chatbot-messages" class="chat-body flex-1 overflow-y-auto min-h-[350px] scrollbar-hide flex flex-col">
                <div class="chat-bubble self-start mb-2">
                    Hola 👋 Soy el asistente de MLD. ¿Qué necesitas hoy: cotizar un servicio, elegir la mejor opción para tu negocio o mejorar tu presencia web?
                </div>
            </div>

            <!-- Quick Actions -->
            <div id="chatbot-actions" class="quick-actions border-t border-white/5">
                <button class="quick-action" data-msg="Quiero cotizar un servicio">Quiero cotizar</button>
                <button class="quick-action" data-msg="¿Qué servicio me conviene?">¿Qué me conviene?</button>
                <button class="quick-action" data-msg="Hablar por WhatsApp">WhatsApp Directo</button>
            </div>

            <!-- Input -->
            <form id="chatbot-form" class="p-4 bg-black border-t border-white/10 flex gap-2">
                <input type="text" id="chatbot-input" placeholder="Escribe tu duda aquí..." class="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white focus:outline-none focus:border-[#ff6600] transition">
                <button type="submit" class="text-white p-3 rounded-full hover:scale-110 active:scale-95 transition shadow-lg shadow-orange-500/20" style="background-color: ${BRAND_COLOR}">
                    <i data-lucide="send" class="w-5 h-5"></i>
                </button>
            </form>
        </div>

        <!-- Toggle Button -->
        <button id="chat-toggle" class="text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/40 hover:scale-110 active:scale-90 transition-all duration-300 group relative" style="background-color: ${BRAND_COLOR}">
            <i data-lucide="message-square" class="w-7 h-7 group-hover:hidden"></i>
            <i data-lucide="chevron-down" class="w-7 h-7 hidden group-hover:block"></i>
            <span class="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-2 border-black rounded-full"></span>
        </button>
    </div>
    `;

    // Inject HTML
    const container = document.createElement('div');
    container.innerHTML = chatbotHTML;
    document.body.appendChild(container);

    // Initial Lucide icons
    if (window.lucide) {
        window.lucide.createIcons({
            root: document.getElementById('chatbot-widget')
        });
    }

    const toggleBtn = document.getElementById("chat-toggle");
    const panel = document.getElementById("chatbot-panel");
    const closeBtn = document.getElementById("close-chat");
    const messagesEl = document.getElementById("chatbot-messages");
    const form = document.getElementById("chatbot-form");
    const input = document.getElementById("chatbot-input");
    const quickBtns = document.querySelectorAll(".quick-action");

    let history = [
        { role: "assistant", content: "Hola 👋 Soy el asistente de MLD. ¿Qué necesitas hoy: cotizar un servicio, elegir la mejor opción para tu negocio o mejorar tu presencia web?" }
    ];

    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, (m) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[m]));
    }

    function linkify(text) {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return text.split(urlRegex).map((part, i) => {
            if (i % 2 === 1) { // It's a URL
                const escapedUrl = escapeHtml(part);
                let displayUrl = escapedUrl;
                if (displayUrl.length > 35) {
                    displayUrl = displayUrl.substring(0, 32) + "...";
                }
                return `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" class="mld-link">${displayUrl}</a>`;
            }
            return escapeHtml(part);
        }).join("");
    }

    function addMessage(role, text) {
        const div = document.createElement("div");
        if (role === "user") {
            div.className = "chat-bubble self-end ml-auto mb-4 border border-orange-500/20 shadow-lg shadow-orange-500/5";
            div.style.backgroundColor = "rgba(255, 102, 0, 0.15)";
            div.style.color = "#fff";
            div.textContent = text;
        } else {
            div.className = "chat-bubble self-start mb-4";
            div.innerHTML = linkify(text);
        }
        messagesEl.appendChild(div);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addWhatsAppButton(messageText, url) {
        const wrap = document.createElement("div");
        wrap.className = "chat-bubble self-start mb-4";

        const p = document.createElement("div");
        p.className = "mb-3";
        p.textContent = messageText;

        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = "mld-wa-btn flex items-center justify-center gap-2 group";

        // Add icon manually or use innerHTML
        a.innerHTML = `<i data-lucide="message-circle" class="w-4 h-4"></i> <span>Abrir WhatsApp</span>`;

        wrap.appendChild(p);
        wrap.appendChild(a);
        messagesEl.appendChild(wrap);

        if (window.lucide) {
            window.lucide.createIcons({ root: wrap });
        }

        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    // Public API
    window.mldChat = { addMessage, addWhatsAppButton, openChat, closeChat };

    function openChat() {
        panel.classList.remove("hidden");
        panel.setAttribute("aria-hidden", "false");
    }

    function closeChat() {
        panel.classList.add("hidden");
        panel.setAttribute("aria-hidden", "true");
    }

    toggleBtn?.addEventListener("click", () => {
        if (panel.classList.contains("hidden")) openChat();
        else closeChat();
    });

    closeBtn?.addEventListener("click", closeChat);

    quickBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const q = btn.dataset.msg;
            if (q) sendUserMessage(q);
        });
    });

    form?.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = (input?.value || "").trim();
        if (!text) return;
        sendUserMessage(text);
    });

    async function sendUserMessage(text) {
        if (input) input.value = "";
        openChat();
        addMessage("user", text);
        history.push({ role: "user", content: text });

        // Intent detection for immediate WhatsApp (Only if specifically asking for contact info)
        const specificContactIntent = /link|enlace|numero|número|pasar al whatsapp|dame el whatsapp/i.test(text);
        if (specificContactIntent) {
            setTimeout(() => {
                addWhatsAppButton("Aquí tienes el acceso directo a nuestro WhatsApp para agendar tu diagnóstico:", WHATSAPP_LINK);
            }, 600);
            return;
        }

        const thinkingDiv = document.createElement("div");
        thinkingDiv.className = "chat-bubble self-start mb-4 text-xs italic animate-pulse flex items-center gap-2";
        thinkingDiv.style.color = "rgba(255, 255, 255, 0.55)";
        thinkingDiv.innerHTML = `<div class="chat-status-dot !bg-[#ff6600]"></div> Consultando mi cerebro estratégico...`;
        messagesEl.appendChild(thinkingDiv);
        messagesEl.scrollTop = messagesEl.scrollHeight;

        try {
            const res = await fetch(WORKER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: history })
            });

            if (thinkingDiv.parentNode) messagesEl.removeChild(thinkingDiv);

            const isJson = (res.headers.get("content-type") || "").includes("application/json");
            const responseText = await res.text();
            let data;
            try {
                data = isJson ? JSON.parse(responseText) : { reply: responseText };
            } catch (e) {
                data = { reply: responseText };
            }

            if (!res.ok) {
                const errorMsg = data?.detail || data?.error || responseText || ("HTTP " + res.status);
                throw new Error(errorMsg);
            }

            const reply = data.reply || "¿Me podrías dar un poco más de detalle sobre tu negocio?";

            // Intercept links in AI response to render as buttons
            const waRegex = /https?:\/\/(wa\.link|wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)[^\s)]+/g;
            const waMatch = reply.match(waRegex);

            if (waMatch) {
                const cleanText = reply.replace(waRegex, "").trim();
                addWhatsAppButton(cleanText || "Conecta con nosotros directamente:", waMatch[0]);
            } else {
                addMessage("bot", reply);
            }

            history.push({ role: "assistant", content: reply });

            // Manage history length
            if (history.length > 20) history = [history[0], ...history.slice(-19)];
        } catch (err) {
            if (thinkingDiv.parentNode) messagesEl.removeChild(thinkingDiv);
            console.error("Chatbot Error:", err);

            const errorDiv = document.createElement("div");
            errorDiv.className = "chat-bubble self-start mb-4 border border-red-500/20";
            errorDiv.innerHTML = `
                <p class="mb-1 text-red-400 font-bold">Error de conexión</p>
                <p class="mb-3 text-xs text-gray-400">${escapeHtml(String(err).slice(0, 150))}</p>
                <div class="flex flex-col gap-2">
                    <button onclick="location.reload()" class="bg-white/10 hover:bg-white/20 py-2 px-4 rounded-xl text-xs transition font-bold">Reintentar conexión</button>
                    <a href="${WHATSAPP_LINK}" target="_blank" class="bg-[#25D366] text-black font-bold py-2 px-4 rounded-xl text-xs text-center no-underline">Ir a WhatsApp Directo</a>
                </div>
            `;
            messagesEl.appendChild(errorDiv);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }
    }
})();
