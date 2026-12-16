(function initShadsMobileShell() {
    if (document.getElementById("snsMobShellStyles")) return;

    const style = document.createElement("style");
    style.id = "snsMobShellStyles";
    style.textContent = `
        .sns-mob-search-strip,
        .sns-mob-cat-rail,
        .sns-mob-bottom-nav,
        .sns-mob-drawer {
            display: none;
        }

        @media (max-width: 992px) {
            body {
                padding-bottom: 68px !important;
            }

            .sns-header {
                position: sticky !important;
                top: 0 !important;
                z-index: 1050 !important;
                background: #F5EFE6 !important;
            }

            .sns-header-inner {
                height: 60px !important;
                padding: 0 14px !important;
                gap: 10px !important;
            }

            .sns-desktop-nav,
            .sns-header-actions .sns-currency,
            .sns-header-actions .sns-quote-btn,
            .sns-mobile-menu {
                display: none !important;
            }

            .sns-brand {
                gap: 9px !important;
            }

            .sns-brand-icon {
                width: 36px !important;
                height: 36px !important;
            }

            .sns-brand-icon img {
                width: 21px !important;
                height: 21px !important;
            }

            .sns-brand-name {
                font-size: 22px !important;
            }

            .sns-brand-sub {
                font-size: 7.5px !important;
                margin-top: 3px !important;
                letter-spacing: 0.24em !important;
            }

            .sns-header-actions {
                gap: 8px !important;
            }

            .sns-mobile-toggle {
                display: inline-flex !important;
                align-items: center;
                justify-content: center;
                width: 38px;
                height: 38px;
                border: 1px solid #DFD5C7;
                border-radius: 8px;
                background: #FFFFFF;
                color: #29231F;
                font-size: 16px;
            }

            .sns-mob-search-strip {
                display: block;
                background: #F5EFE6;
                padding: 0 14px 10px;
                border-bottom: 1px solid #E4D8C9;
            }

            .sns-mob-search-form {
                display: flex;
                align-items: center;
                background: #FFFFFF;
                border: 1.5px solid #D5C8B8;
                border-radius: 10px;
                overflow: hidden;
                height: 40px;
                box-shadow: 0 2px 6px rgba(41, 35, 31, 0.05);
            }

            .sns-mob-search-form input {
                flex: 1;
                border: none;
                outline: none;
                padding: 0 12px;
                font-size: 13.5px;
                color: #29231F;
                background: transparent;
            }

            .sns-mob-search-form button {
                width: 44px;
                height: 100%;
                border: none !important;
                border-radius: 0 !important;
                background: #B96749 !important;
                color: #FFFFFF !important;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                transform: none !important;
            }

            .sns-mob-cat-rail {
                display: flex;
                align-items: center;
                gap: 8px;
                overflow-x: auto;
                -webkit-overflow-scrolling: touch;
                scrollbar-width: none;
                background: #FFFFFF;
                padding: 10px 14px;
                border-bottom: 1px solid #EDE6DC;
            }

            .sns-mob-cat-rail::-webkit-scrollbar {
                display: none;
            }

            .sns-mob-cat-chip {
                flex: 0 0 auto;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 7px 13px;
                border-radius: 999px;
                background: #F7F3ED;
                border: 1px solid #E4D8C9;
                font-size: 12px;
                font-weight: 600;
                color: #29231F;
                white-space: nowrap;
                text-decoration: none;
            }

            .sns-mob-cat-chip.is-active {
                background: #29231F;
                border-color: #29231F;
                color: #FFFFFF;
            }

            .sns-mob-cat-chip i {
                color: #B96749;
                font-size: 11px;
            }

            .sns-mob-cat-chip.is-active i {
                color: #D5B77D;
            }

            /* 2-Column Product Grid on Collections Mobile */
            #collectionsGrid.sns-products-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 12px !important;
            }

            #collectionsGrid .sns-prod-info {
                padding: 10px 8px 4px !important;
            }

            #collectionsGrid .sns-prod-title {
                font-size: 13px !important;
                line-height: 1.3 !important;
            }

            #collectionsGrid .sns-prod-sub {
                font-size: 11px !important;
            }

            .sns-wa-float {
                bottom: 76px !important;
                right: 14px !important;
            }

            .sns-wa-bubble {
                display: none !important;
            }

            .sns-wa-circle {
                width: 46px !important;
                height: 46px !important;
                font-size: 22px !important;
            }

            .sns-mob-bottom-nav {
                position: fixed;
                left: 0;
                right: 0;
                bottom: 0;
                height: 60px;
                background: #FFFFFF;
                border-top: 1px solid #E4D8C9;
                box-shadow: 0 -4px 18px rgba(41, 35, 31, 0.08);
                z-index: 1100;
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                align-items: center;
            }

            .sns-mob-bnav-item {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 3px;
                text-decoration: none;
                color: #5C554C;
                font-size: 10px;
                font-weight: 600;
                height: 100%;
            }

            .sns-mob-bnav-item i {
                font-size: 16px;
            }

            .sns-mob-bnav-item.is-active,
            .sns-mob-bnav-item:active {
                color: #B96749;
            }

            .sns-mob-drawer {
                display: block;
                position: fixed;
                inset: 0;
                z-index: 3000;
                visibility: hidden;
                pointer-events: none;
                transition: visibility 0.3s ease;
            }

            .sns-mob-drawer.is-open {
                visibility: visible;
                pointer-events: auto;
            }

            .sns-mob-backdrop {
                position: absolute;
                inset: 0;
                background: rgba(28, 25, 23, 0.65);
                backdrop-filter: blur(4px);
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .sns-mob-drawer.is-open .sns-mob-backdrop {
                opacity: 1;
            }

            .sns-mob-panel {
                position: absolute;
                top: 0;
                left: 0;
                bottom: 0;
                width: min(330px, 84vw);
                background: #FFFFFF;
                border-right: 1px solid #E4D8C9;
                display: flex;
                flex-direction: column;
                transform: translateX(-100%);
                transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                box-shadow: 18px 0 45px rgba(28, 25, 23, 0.22);
            }

            .sns-mob-drawer.is-open .sns-mob-panel {
                transform: translateX(0);
            }

            .sns-mob-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 16px 18px;
                background: #29231F;
                color: #F5EFE6;
            }

            .sns-mob-brand {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                text-decoration: none;
                font-family: 'Cormorant Garamond', serif !important;
                font-size: 18px;
                font-weight: 600;
                letter-spacing: 0.12em;
                color: #F5EFE6;
            }

            .sns-mob-close {
                width: 34px;
                height: 34px;
                border-radius: 50%;
                border: 1px solid rgba(245, 239, 230, 0.25);
                background: transparent;
                color: #F5EFE6;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 15px;
                cursor: pointer;
            }

            .sns-mob-nav {
                flex: 1;
                overflow-y: auto;
                padding: 8px 18px 24px;
                display: flex;
                flex-direction: column;
            }

            .sns-mob-sec-label {
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.18em;
                text-transform: uppercase;
                color: #B96749;
                margin: 16px 0 6px;
            }

            .sns-mob-link,
            .sns-mob-acc-btn {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 14px 0;
                border-bottom: 1px solid #F0EAE1;
                background: none;
                border-top: none;
                border-left: none;
                border-right: none;
                font-family: 'Plus Jakarta Sans', sans-serif;
                font-size: 13.5px;
                font-weight: 600;
                color: #29231F;
                text-decoration: none;
                text-align: left;
                cursor: pointer;
            }

            .sns-mob-acc-btn i {
                font-size: 11px;
                color: #B96749;
                transition: transform 0.25s ease;
            }

            .sns-mob-acc-btn[aria-expanded="true"] i {
                transform: rotate(45deg);
            }

            .sns-mob-acc-body {
                padding: 4px 0 10px 12px;
                border-bottom: 1px solid #F0EAE1;
                display: flex;
                flex-direction: column;
            }

            .sns-mob-acc-body[hidden] {
                display: none;
            }

            .sns-mob-acc-body a {
                padding: 9px 0;
                font-size: 13px;
                color: #5C554C;
                text-decoration: none;
            }

            .sns-mob-foot {
                padding: 14px 18px 20px;
                border-top: 1px solid #EAE4DC;
                background: #FAF8F5;
            }

            .sns-mob-wa {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                width: 100%;
                padding: 13px;
                background: #B96749;
                color: #FFFFFF;
                font-size: 11.5px;
                font-weight: 700;
                letter-spacing: 0.14em;
                text-transform: uppercase;
                border-radius: 8px;
                text-decoration: none;
            }
        }
    `;
    document.head.appendChild(style);

    const params = new URLSearchParams(window.location.search);
    const currentItem = params.get("item") || "";
    const currentCat = (params.get("category") || "").toLowerCase();
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

    const header = document.getElementById("snsHeader");
    if (header && !header.querySelector(".sns-mob-search-strip")) {
        const searchStrip = document.createElement("div");
        searchStrip.className = "sns-mob-search-strip";
        searchStrip.innerHTML = `
            <form class="sns-mob-search-form" action="collections.html" method="get" role="search">
                <input type="search" name="item" value="${currentItem.replace(/"/g, "&quot;")}" placeholder="Search blinds, curtains, pergolas..." aria-label="Search products">
                <button type="submit" aria-label="Search">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </button>
            </form>
        `;

        const catRail = document.createElement("div");
        catRail.className = "sns-mob-cat-rail";
        catRail.setAttribute("aria-label", "Quick Categories");

        const chips = [
            { href: "collections.html", cat: "", icon: "fa-border-all", label: "All" },
            { href: "collections.html?category=window-shades", cat: "window-shades", icon: "fa-blinds", label: "Blinds & Shades" },
            { href: "collections.html?category=curtains", cat: "curtains", icon: "fa-columns", label: "Curtains" },
            { href: "collections.html?category=pergolas", cat: "pergolas", icon: "fa-umbrella-beach", label: "Pergolas" },
            { href: "collections.html?category=partitions", cat: "partitions", icon: "fa-building", label: "Partitions" },
            { href: "collections.html?category=interiors", cat: "interiors", icon: "fa-layer-group", label: "Ceilings & Walls" }
        ];

        catRail.innerHTML = chips.map((c) => {
            const active = path === "collections.html" && currentCat === c.cat ? " is-active" : "";
            return `<a href="${c.href}" class="sns-mob-cat-chip${active}"><i class="fa-solid ${c.icon}"></i> ${c.label}</a>`;
        }).join("");

        header.appendChild(searchStrip);
        header.appendChild(catRail);
    }

    if (!document.getElementById("snsMobDrawer")) {
        const drawer = document.createElement("div");
        drawer.className = "sns-mob-drawer";
        drawer.id = "snsMobDrawer";
        drawer.setAttribute("aria-hidden", "true");
        drawer.innerHTML = `
            <div class="sns-mob-backdrop" id="snsMobBackdrop"></div>
            <aside class="sns-mob-panel" aria-label="Mobile Navigation">
                <div class="sns-mob-head">
                    <a href="index.html" class="sns-mob-brand">
                        <img src="assets/logo.png" alt="Shads N Shadow" width="28" height="28">
                        <span>SHADS N SHADOW</span>
                    </a>
                    <button type="button" class="sns-mob-close" id="snsMobClose" aria-label="Close mobile menu">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <nav class="sns-mob-nav">
                    <div class="sns-mob-sec-label">Shop By Department</div>

                    <div class="sns-mob-acc">
                        <button type="button" class="sns-mob-acc-btn" aria-expanded="false">
                            <span>Window Shades &amp; Blinds</span>
                            <i class="fa-solid fa-plus"></i>
                        </button>
                        <div class="sns-mob-acc-body" hidden>
                            <a href="collections.html?category=window-shades">All Window Shades</a>
                            <a href="product-detail.html?product=roller-blinds">Roller Blinds</a>
                            <a href="product-detail.html?product=duette-honeycomb">Duette Honeycomb</a>
                            <a href="product-detail.html?product=venetian-wood-blinds">Venetian Wood Blinds</a>
                            <a href="product-detail.html?product=skylight-shades-standard">Skylight Shades</a>
                        </div>
                    </div>

                    <div class="sns-mob-acc">
                        <button type="button" class="sns-mob-acc-btn" aria-expanded="false">
                            <span>Curtains &amp; Drapery</span>
                            <i class="fa-solid fa-plus"></i>
                        </button>
                        <div class="sns-mob-acc-body" hidden>
                            <a href="collections.html?category=curtains">All Curtains &amp; Drapes</a>
                            <a href="product-detail.html?product=motorized-curtains">Ripplefold Curtains</a>
                            <a href="product-detail.html?product=ripple-fold-sheers">Linen Ripple Fold Sheers</a>
                            <a href="product-detail.html?product=pinch-pleat-curtains">Triple Pinch-Pleat Drapes</a>
                            <a href="product-detail.html?product=roman-blinds-02">Tailored Roman Shades</a>
                        </div>
                    </div>

                    <div class="sns-mob-acc">
                        <button type="button" class="sns-mob-acc-btn" aria-expanded="false">
                            <span>Pergolas, Partitions &amp; Interiors</span>
                            <i class="fa-solid fa-plus"></i>
                        </button>
                        <div class="sns-mob-acc-body" hidden>
                            <a href="collections.html?category=pergolas">Bioclimatic Pergolas &amp; Awnings</a>
                            <a href="collections.html?category=partitions">Office Glass Partitions</a>
                            <a href="collections.html?category=interiors">Ceilings, Wallpapers &amp; Flooring</a>
                        </div>
                    </div>

                    <div class="sns-mob-sec-label">Explore &amp; Support</div>
                    <a href="index.html" class="sns-mob-link">Home</a>
                    <a href="collections.html" class="sns-mob-link">All Collections</a>
                    <a href="how-it-works.html" class="sns-mob-link">How It Works</a>
                    <a href="about.html" class="sns-mob-link">About Us</a>
                    <a href="contact.html" class="sns-mob-link">Contact &amp; Showroom</a>
                    <a href="account.html" class="sns-mob-link">My Account &amp; Favourites</a>
                </nav>

                <div class="sns-mob-foot">
                    <a href="https://wa.me/919493269315?text=Hello%20Shads%20N%20Shadow,%20I%20would%20like%20to%20book%20a%20free%20measurement."
                       target="_blank" rel="noopener noreferrer" class="sns-mob-wa">
                        <i class="fa-brands fa-whatsapp"></i> Book Free Measurement
                    </a>
                </div>
            </aside>
        `;
        document.body.appendChild(drawer);
    }

    if (!document.querySelector(".sns-mob-bottom-nav")) {
        const bottomNav = document.createElement("nav");
        bottomNav.className = "sns-mob-bottom-nav";
        bottomNav.setAttribute("aria-label", "Mobile Bottom Navigation");

        const homeActive = path === "" || path === "index.html" ? " is-active" : "";
        const shopActive = path === "collections.html" || path === "product-detail.html" || path === "blinds-and-shades.html" ? " is-active" : "";
        const accActive = path === "account.html" ? " is-active" : "";

        bottomNav.innerHTML = `
            <a href="index.html" class="sns-mob-bnav-item${homeActive}">
                <i class="fa-solid fa-house"></i>
                <span>Home</span>
            </a>
            <a href="collections.html" class="sns-mob-bnav-item${shopActive}">
                <i class="fa-solid fa-border-all"></i>
                <span>Shop</span>
            </a>
            <a href="account.html#favourites" class="sns-mob-bnav-item">
                <i class="fa-regular fa-heart"></i>
                <span>Saved</span>
            </a>
            <a href="account.html" class="sns-mob-bnav-item${accActive}">
                <i class="fa-regular fa-user"></i>
                <span>Account</span>
            </a>
            <a href="https://wa.me/919493269315?text=Hello%20Shads%20N%20Shadow,%20I%20would%20like%20a%20free%20quote."
               target="_blank" rel="noopener noreferrer" class="sns-mob-bnav-item">
                <i class="fa-brands fa-whatsapp"></i>
                <span>Quote</span>
            </a>
        `;
        document.body.appendChild(bottomNav);
    }

    const openBtn = document.getElementById("snsMobileToggle");
    const drawerEl = document.getElementById("snsMobDrawer");
    const closeBtn = document.getElementById("snsMobClose");
    const backdrop = document.getElementById("snsMobBackdrop");

    function openDrawer() {
        if (!drawerEl) return;
        drawerEl.classList.add("is-open");
        drawerEl.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
        if (!drawerEl) return;
        drawerEl.classList.remove("is-open");
        drawerEl.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    if (openBtn && !openBtn.dataset.mobBound) {
        openBtn.dataset.mobBound = "1";
        openBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openDrawer();
        });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);

    document.querySelectorAll(".sns-mob-acc-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const expanded = btn.getAttribute("aria-expanded") === "true";
            const body = btn.nextElementSibling;
            btn.setAttribute("aria-expanded", String(!expanded));
            if (body) body.hidden = expanded;
        });
    });
})();