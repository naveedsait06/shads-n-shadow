(function initShadsHeaderAndAccountPopover() {
    const API_BASE = "https://shads-n-shadow.onrender.com";
    const CACHE_KEY = "sns_cached_user";
    let currentUser = null;

    function readCachedUser() {
        try {
            const raw = localStorage.getItem(CACHE_KEY) || sessionStorage.getItem(CACHE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function writeCachedUser(user) {
        try {
            if (user) {
                localStorage.setItem(CACHE_KEY, JSON.stringify(user));
            } else {
                localStorage.removeItem(CACHE_KEY);
                sessionStorage.removeItem(CACHE_KEY);
            }
        } catch {}
    }

    function authHeaders() {
        const headers = { "Content-Type": "application/json" };
        if (currentUser && currentUser.id) {
            headers["x-user-id"] = String(currentUser.id);
        }
        return headers;
    }

    const style = document.createElement("style");
    style.textContent = `
        .sns-header-actions > .sns-currency,
        .sns-header-actions > .sns-quote-btn,
        .sns-header-actions > .sns-region-wrap,
        .sns-header-actions > #snsHeaderQuoteBtn {
            display: none !important;
        }

        .sns-icon-group {
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: 14px;
        }

        .sns-icon-btn {
            position: relative;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: none;
            background: transparent;
            color: #29231F;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 17px;
            cursor: pointer;
            text-decoration: none;
            transition: color 0.22s ease, background 0.22s ease, transform 0.22s ease;
        }

        .sns-icon-btn:hover {
            color: #B96749;
            background: rgba(185, 103, 73, 0.08);
            transform: translateY(-1px);
        }

        .sns-icon-btn.is-avatar {
            background: #1A1715;
            color: #FFFFFF;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 13.5px;
            font-weight: 700;
        }

        .sns-icon-btn.is-avatar:hover {
            background: #B96749;
            color: #FFFFFF;
        }

        .sns-icon-badge {
            position: absolute;
            top: 1px;
            right: 0;
            min-width: 16px;
            height: 16px;
            padding: 0 4px;
            border-radius: 999px;
            background: #B96749;
            color: #FFFFFF;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 9.5px;
            font-weight: 700;
            line-height: 16px;
            text-align: center;
            display: none;
        }

        .sns-icon-badge.has-items {
            display: inline-block;
        }

        .sns-account-popover {
            position: absolute;
            top: calc(100% + 14px);
            right: 0;
            width: 310px;
            background: #FFFFFF;
            border: 1px solid #EAE4DC;
            border-radius: 18px;
            box-shadow: 0 18px 45px rgba(26, 23, 21, 0.14);
            padding: 20px;
            z-index: 10050;
            font-family: 'Plus Jakarta Sans', sans-serif;
            color: #1A1715;
            opacity: 0;
            visibility: hidden;
            transform: translateY(-6px);
            transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;
        }

        .sns-account-popover.open {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }

        .sns-pop-top {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            margin-bottom: 16px;
        }

        .sns-pop-title {
            font-size: 18px;
            font-weight: 700;
            color: #1A1715;
            margin: 0 0 4px;
        }

        .sns-pop-email {
            font-size: 13px;
            color: #7A736B;
            word-break: break-all;
        }

        .sns-pop-close {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: none;
            background: #F4F1EC;
            color: #1A1715;
            font-size: 15px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .sns-pop-menu {
            border: 1px solid #E6E0D8;
            border-radius: 12px;
            overflow: hidden;
            background: #FFFFFF;
        }

        .sns-pop-link {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 16px;
            font-size: 14.5px;
            font-weight: 500;
            color: #1A1715;
            text-decoration: none;
            border-bottom: 1px solid #ECE7E0;
            transition: background 0.15s ease, color 0.15s ease;
        }

        .sns-pop-link:last-child {
            border-bottom: none;
        }

        .sns-pop-link:hover {
            background: #FAF6F0;
            color: #B96749;
        }

        .sns-pop-count {
            font-size: 11.5px;
            font-weight: 700;
            padding: 2px 8px;
            border-radius: 999px;
            background: #F5EFE6;
            color: #B96749;
        }

        .sns-pop-signout {
            width: 100%;
            margin-top: 12px;
            padding: 10px;
            background: transparent;
            border: none;
            font-family: inherit;
            font-size: 12.5px;
            font-weight: 600;
            color: #7A736B;
            cursor: pointer;
            text-align: center;
        }

        .sns-pop-signout:hover {
            color: #9E2A2B;
            text-decoration: underline;
        }

        .sns-wish-active i {
            color: #B96749 !important;
            font-weight: 900 !important;
        }
    `;
    document.head.appendChild(style);

    const iconGroup = document.createElement("div");
    iconGroup.className = "sns-icon-group";
    iconGroup.innerHTML = `
        <a href="account.html#favourites" class="sns-icon-btn" id="snsWishlistIconBtn" title="Favourites" aria-label="Favourites">
            <i class="fa-regular fa-heart"></i>
        </a>
        <button type="button" class="sns-icon-btn" id="snsAccountTrigger" title="Log in or sign up" aria-label="Account">
            <i class="fa-regular fa-user"></i>
        </button>

        <div class="sns-account-popover" id="snsAccountPopover" role="dialog" aria-label="Account menu">
            <div class="sns-pop-top">
                <div>
                    <div class="sns-pop-title">Account</div>
                    <div class="sns-pop-email" id="snsPopEmail"></div>
                </div>
                <button type="button" class="sns-pop-close" id="snsPopCloseBtn" aria-label="Close">&times;</button>
            </div>
            <div class="sns-pop-menu">
                <a href="account.html#profile" class="sns-pop-link">
                    <span>Profile</span>
                </a>
                <a href="account.html#favourites" class="sns-pop-link">
                    <span>Favourites</span>
                    <span class="sns-pop-count" id="snsPopWishCount" style="display:none;">0</span>
                </a>
                <a href="admin.html" class="sns-pop-link" id="snsPopAdminLink" style="display:none; color:#B96749; font-weight:700;">
                    <span>Admin Dashboard</span>
                </a>
            </div>
            <button type="button" class="sns-pop-signout" id="snsPopSignoutBtn">Sign out</button>
        </div>
    `;

    const headerActions = document.querySelector(".sns-header-actions");
    if (headerActions) {
        const mobileToggle = headerActions.querySelector(".sns-mobile-toggle");
        if (mobileToggle) headerActions.insertBefore(iconGroup, mobileToggle);
        else headerActions.appendChild(iconGroup);
    }

    const accountBtn = document.getElementById("snsAccountTrigger");
    const wishlistBtn = document.getElementById("snsWishlistIconBtn");
    const popover = document.getElementById("snsAccountPopover");
    const popEmail = document.getElementById("snsPopEmail");
    const popCloseBtn = document.getElementById("snsPopCloseBtn");
    const popSignoutBtn = document.getElementById("snsPopSignoutBtn");
    const popWishCount = document.getElementById("snsPopWishCount");
    const popAdminLink = document.getElementById("snsPopAdminLink");

    function closePopover() {
        if (popover) popover.classList.remove("open");
    }

    if (accountBtn) {
        accountBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!currentUser) {
                window.location.href = "account.html";
                return;
            }
            popover.classList.toggle("open");
        });
    }

    if (popCloseBtn) {
        popCloseBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            closePopover();
        });
    }

    document.addEventListener("click", (e) => {
        if (popover && popover.classList.contains("open") && !iconGroup.contains(e.target)) {
            closePopover();
        }
    });

    if (popSignoutBtn) {
        popSignoutBtn.addEventListener("click", async () => {
            try {
                await fetch(`${API_BASE}/api/auth/logout`, {
                    method: "POST",
                    headers: authHeaders(),
                    credentials: "include"
                });
            } catch {}
            writeCachedUser(null);
            closePopover();
            updateHeaderIcons(null);
        });
    }

    function getUniqueSavedNames(user) {
        const list = user && Array.isArray(user.inquiries) ? user.inquiries : [];
        return new Set(list.map((i) => (i.product_name || "").trim().toLowerCase()).filter(Boolean));
    }

    function extractProductInfoFromCard(btn) {
        let el = btn.parentElement;
        for (let depth = 0; depth < 6 && el; depth++) {
            const titleEl = el.querySelector("h2, h3, h4, .sns-product-title, .sns-card-title, .product-title, [class*='title']");
            if (titleEl && titleEl.textContent.trim().length > 2) {
                const subEl = el.querySelector("p, span, small, [class*='sub'], [class*='cat']");
                const category = subEl && subEl !== titleEl ? subEl.textContent.trim() : "Custom Measured";
                return {
                    productName: titleEl.textContent.trim(),
                    category
                };
            }
            el = el.parentElement;
        }
        return null;
    }

    function isCardHeartButton(btn) {
        if (!btn || btn.closest(".sns-header-actions") || btn.id === "snsToggleSaveBtn") return false;
        if (btn.matches(".sns-card-heart, [data-wishlist-btn], [class*='heart'], [class*='wish'], [aria-label*='wish' i], [title*='wish' i], [title*='save' i]")) {
            return true;
        }
        if (btn.querySelector("i.fa-heart")) return true;
        return false;
    }

    function syncDetailSaveButton(user) {
        const saveBtn = document.getElementById("snsToggleSaveBtn");
        if (!saveBtn) return;

        const savedNames = Array.from(getUniqueSavedNames(user));
        const pageHeading = (
            document.querySelector("main h1, .sns-ref-title, #pdTitle, #crumbText")?.textContent ||
            document.title ||
            ""
        ).trim().toLowerCase();

        const urlParams = new URLSearchParams(window.location.search);
        const productParam = (urlParams.get("product") || "").replace(/-/g, " ").toLowerCase();

        const isSaved = savedNames.some((saved) => {
            if (!saved) return false;
            if (pageHeading && (pageHeading.includes(saved) || saved.includes(pageHeading))) return true;
            if (productParam) {
                const keyWords = productParam.split(" ").filter((w) => w.length > 3);
                if (keyWords.length > 0 && keyWords.every((kw) => saved.includes(kw))) return true;
            }
            return false;
        });

        saveBtn.innerHTML = isSaved
            ? `<i class="fa-solid fa-check"></i> SAVED TO FAVOURITES`
            : `<i class="fa-regular fa-heart"></i> ADD TO FAVOURITES`;
    }

    function syncAllCardHearts(user) {
        const savedSet = getUniqueSavedNames(user);
        document.querySelectorAll("button, a").forEach((btn) => {
            if (!isCardHeartButton(btn)) return;
            const info = extractProductInfoFromCard(btn);
            if (!info) return;
            const active = savedSet.has(info.productName.toLowerCase());
            btn.classList.toggle("sns-wish-active", active);
            btn.classList.toggle("active", active);
            btn.classList.toggle("liked", active);
            const icon = btn.querySelector("i");
            if (icon) {
                icon.className = active ? "fa-solid fa-heart" : "fa-regular fa-heart";
            }
        });
    }

    function updateHeaderIcons(user) {
        currentUser = user;
        writeCachedUser(user);

        if (accountBtn) {
            if (user) {
                const initial = (user.full_name || user.email || "U").trim().charAt(0).toUpperCase();
                accountBtn.title = `Account (${user.email})`;
                accountBtn.classList.add("is-avatar");
                accountBtn.textContent = initial;
                if (popEmail) popEmail.textContent = user.email || "";

                const uniqueCount = getUniqueSavedNames(user).size;

                if (uniqueCount > 0) {
                    if (popWishCount) {
                        popWishCount.textContent = String(uniqueCount);
                        popWishCount.style.display = "inline-block";
                    }
                    if (wishlistBtn) {
                        wishlistBtn.innerHTML = `<i class="fa-solid fa-heart" style="color:#B96749;"></i>`;
                    }
                } else {
                    if (popWishCount) popWishCount.style.display = "none";
                    if (wishlistBtn) wishlistBtn.innerHTML = `<i class="fa-regular fa-heart"></i>`;
                }

                if (popAdminLink) {
                    popAdminLink.style.display = user.is_admin ? "flex" : "none";
                }
            } else {
                accountBtn.title = "Log in or sign up";
                accountBtn.classList.remove("is-avatar");
                accountBtn.innerHTML = `<i class="fa-regular fa-user"></i>`;
                if (wishlistBtn) wishlistBtn.innerHTML = `<i class="fa-regular fa-heart"></i>`;
                if (popWishCount) popWishCount.style.display = "none";
                if (popAdminLink) popAdminLink.style.display = "none";
            }
        }

        syncDetailSaveButton(user);
        syncAllCardHearts(user);
    }

    async function toggleProductInFavourites(productName, category = "") {
        if (!currentUser) {
            window.location.href = "account.html";
            return null;
        }
        const res = await fetch(`${API_BASE}/api/inquiries/toggle`, {
            method: "POST",
            headers: authHeaders(),
            credentials: "include",
            body: JSON.stringify({ product_name: productName, category })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not update favourites.");
        updateHeaderIcons(data.user);
        return data;
    }

    document.addEventListener("click", async (e) => {
        const clickedBtn = e.target.closest("button, a");
        if (!isCardHeartButton(clickedBtn)) return;

        e.preventDefault();
        e.stopPropagation();

        if (!currentUser) {
            window.location.href = "account.html";
            return;
        }

        const info = extractProductInfoFromCard(clickedBtn);
        if (!info) return;

        try {
            await toggleProductInFavourites(info.productName, info.category);
        } catch (err) {
            console.warn(err.message);
        }
    }, true);

    const ctaRow = document.querySelector(".sns-ref-cta-row");
    if (ctaRow && !document.getElementById("snsToggleSaveBtn")) {
        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.id = "snsToggleSaveBtn";
        saveBtn.className = "sns-ref-visit-btn";
        saveBtn.innerHTML = `<i class="fa-regular fa-heart"></i> ADD TO FAVOURITES`;

        saveBtn.addEventListener("click", async () => {
            if (!currentUser) {
                window.location.href = "account.html";
                return;
            }
            const productName = (document.getElementById("crumbText")?.textContent || document.title || "").trim();
            const category = (document.getElementById("pdCategory")?.textContent || "").trim();
            try {
                await toggleProductInFavourites(productName, category);
            } catch (err) {
                alert(err.message || "Could not update favourites.");
            }
        });

        ctaRow.appendChild(saveBtn);
    }

    async function syncSiteSettings() {
        try {
            const res = await fetch(`${API_BASE}/api/site-data`, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            const s = data && data.settings ? data.settings : null;
            if (!s) return;

            if (s.announcement_text) {
                document.querySelectorAll(".marquee-track span").forEach((span) => {
                    span.textContent = s.announcement_text;
                });
            }

            const footerBrandP = document.querySelector(".sns-footer-brand p");
            if (s.footer_summary && footerBrandP) {
                footerBrandP.textContent = s.footer_summary;
            }

            if (s.whatsapp_number) {
                const cleanWa = String(s.whatsapp_number).replace(/[^\d]/g, "");
                if (cleanWa) {
                    document.querySelectorAll("a[href*='wa.me/']").forEach((link) => {
                        link.href = link.href.replace(/wa\.me\/\d+/, `wa.me/${cleanWa}`);
                    });
                }
            }

            if (s.contact_email) {
                document.querySelectorAll("a[href^='mailto:']").forEach((link) => {
                    link.href = `mailto:${s.contact_email}`;
                    if (/Email:/i.test(link.textContent)) {
                        link.textContent = `Email: ${s.contact_email} ↗`;
                    } else if (!link.querySelector("*")) {
                        link.textContent = s.contact_email;
                    }
                });
                const conciergeEmailText = document.getElementById("snsConciergeEmailText");
                if (conciergeEmailText) conciergeEmailText.textContent = `${s.contact_email} ↗`;
            }

            if (s.contact_phone) {
                const cleanTel = String(s.contact_phone).replace(/[^\d+]/g, "");
                document.querySelectorAll("a[href^='tel:']").forEach((link) => {
                    link.href = `tel:${cleanTel}`;
                    if (/Call:/i.test(link.textContent)) {
                        link.textContent = `Call: ${s.contact_phone} ↗`;
                    } else if (!link.querySelector("*")) {
                        link.textContent = s.contact_phone;
                    }
                });
                const conciergeWaText = document.getElementById("snsConciergeWaText");
                const conciergeCallText = document.getElementById("snsConciergeCallText");
                if (conciergeWaText) conciergeWaText.textContent = `${s.contact_phone} ↗`;
                if (conciergeCallText) conciergeCallText.textContent = `${s.contact_phone} ↗`;

                const pdContactLink = document.querySelector(".sns-ref-contact-line a");
                if (pdContactLink) pdContactLink.textContent = s.contact_phone;
            }
            const heroSlide1 = document.querySelector(".sns-hero-slide[data-slide='0']");
            if (heroSlide1) {
                const kickerEl = heroSlide1.querySelector(".sns-clean-kicker");
                const titleEl = heroSlide1.querySelector(".sns-clean-title");
                if (s.hero_kicker_1 && kickerEl) kickerEl.textContent = s.hero_kicker_1;
                if (s.hero_title_1 && titleEl) titleEl.innerHTML = s.hero_title_1;
            }

            const consultInner = document.querySelector(".sns-consult-inner");
            if (consultInner) {
                const consultH2 = consultInner.querySelector("h2");
                const consultFirstP = consultInner.querySelector("p");
                if (s.consult_heading && consultH2) consultH2.textContent = s.consult_heading;
                if (s.consult_body && consultFirstP) consultFirstP.textContent = s.consult_body;
            }
        } catch {
            // Keep static defaults when backend server is unreachable
        }
    }

    syncSiteSettings();

    const initialCached = readCachedUser();
    if (initialCached) updateHeaderIcons(initialCached);

    fetch(`${API_BASE}/api/auth/me`, { credentials: "include", headers: authHeaders() })
        .then((r) => r.json())
        .then((data) => {
            if (data.user) updateHeaderIcons(data.user);
            else if (!readCachedUser()) updateHeaderIcons(null);
        })
        .catch(() => {});

    setTimeout(() => {
        if (currentUser) syncAllCardHearts(currentUser);
    }, 600);
})();