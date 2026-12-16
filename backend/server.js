require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);

if (isProduction) {
    app.set("trust proxy", 1);
}

const ALLOWED_ORIGINS = new Set([
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:3000",
    "http://localhost:3000",
    "https://naveedsait06.github.io",
    ...(process.env.ALLOWED_ORIGINS || "")
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean)
]);

const ADMIN_EMAILS = new Set(
    (process.env.ADMIN_EMAILS || "naveedsait06@gmail.com,naveedsait2004@gmail.com")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
);

function isAdminEmail(email) {
    return Boolean(email && ADMIN_EMAILS.has(String(email).trim().toLowerCase()));
}

const SEED_PRODUCTS = [
    { slug: "roller-blinds", title: "Architectural Roller Blinds", html_title: "Architectural Roller <em>Blinds</em>", cat: "window-shades", cat_label: "WINDOW SHADES", motor: "motorized", light: "sunscreen", space: "villa", material: "Solar Sunscreen Weave", img: "assets/ROLLER BLINDS.jfif", gallery: ["assets/Architectural Solar Roller Blinds01.png", "assets/Architectural Solar Roller Blinds02.png", "assets/Architectural Solar Roller Blinds03.png", "assets/Architectural Solar Roller Blinds04.png"], summary: "Cuts daytime glare and heat across sunny rooms while keeping your outside view clear.", description: "Tailored roller shading designed for villas, apartments, and offices across the UAE to reduce glare and solar heat.", specs: "Made to measure • Manual or Somfy motorized • Wipe with a soft dry cloth." },
    { slug: "duette-honeycomb", title: "Duette Honeycomb Shades", html_title: "Duette Honeycomb <em>Shades</em>", cat: "window-shades", cat_label: "WINDOW SHADES", motor: "motorized", light: "blackout", space: "villa", material: "Cellular Non-Woven Insulating Fabric", img: "assets/Duette Thermal Honeycomb Shades01.png", gallery: ["assets/Duette Thermal Honeycomb Shades02.png", "assets/Duette Thermal Honeycomb Shades05.png", "assets/Duette Thermal Honeycomb Shades01.png", "assets/Duette Thermal Honeycomb Shades03.png", "assets/Duette Thermal Honeycomb Shades04.png"], summary: "Cellular air pockets help insulate rooms against heat and keep interiors calm.", description: "Engineered honeycomb cells create a thermal buffer across window openings in homes and workspaces.", specs: "Made to measure • Corded, cordless, or motorized • Light dusting recommended." },
    { slug: "venetian-wood-blinds", title: "Basswood Venetian Timber Blinds", html_title: "Basswood Venetian Timber <em>Blinds</em>", cat: "window-shades", cat_label: "WINDOW SHADES", motor: "manual", light: "sunscreen", space: "office", material: "Natural Kiln-Dried Basswood Timber", img: "assets/VENETIAN BLINDS WOOD 01.png", gallery: ["assets/Basswood Venetian Timber Blinds02.png", "assets/Basswood Venetian Timber Blinds03.png", "assets/Basswood Venetian Timber Blinds04.png", "assets/Basswood Venetian Timber Blinds05.png", "assets/Basswood Venetian Timber Blinds01.png"], summary: "Adjustable timber slats let you angle natural light and privacy effortlessly.", description: "Warm wood slats crafted for studies, lounges, and executive spaces with clean horizontal lines.", specs: "Made to measure • Tilting slat control • Wipe with a dry or slightly damp cloth." },
    { slug: "skylight-shades-standard", title: "Engineered Glass Atrium Skylight Shades", html_title: "Engineered Glass Atrium Skylight <em>Shades</em>", cat: "window-shades", cat_label: "WINDOW SHADES", motor: "motorized", light: "sunscreen", space: "villa", material: "UV-Filtering Tensioned Technical Fabric", img: "assets/SKYLIGHT SHADES.png", gallery: ["assets/Engineered Glass Atrium Skylight Shades04.png", "assets/Engineered Glass Atrium Skylight Shades01.png", "assets/Engineered Glass Atrium Skylight Shades02.png", "assets/Engineered Glass Atrium Skylight Shades03.png", "assets/Engineered Glass Atrium Skylight Shades05.png"], summary: "Overhead shading tailored for skylights, glass roofs, and bright atrium openings.", description: "Built for angled or overhead glazing to soften bright sun and improve indoor comfort.", specs: "Custom measured • Motorized options available • Gentle dry dusting." },
    { slug: "motorized-curtains", title: "Ripplefold Curtains", html_title: "Ripplefold <em>Curtains</em>", cat: "curtains", cat_label: "CURTAINS & DRAPERY", motor: "motorized", light: "blackout", space: "villa", material: "Woven Linen-Blend Drapery & Sheer", img: "assets/Curtains - Ripplefold Main & Sheer 02.jpg", gallery: ["assets/Ripplefold Curtains01.png", "assets/Ripplefold Curtains02.png", "assets/Ripplefold Curtains03.png", "assets/Ripplefold Curtains04.png", "assets/Ripplefold Curtains05.png"], summary: "Even, flowing wave folds paired with smooth motorized track operation.", description: "Designed for wide sliding doors and tall windows with consistent ripple drapery and smart control options.", specs: "Custom stitched to height • Somfy motorized • Steam or professional fabric care." },
    { slug: "ripple-fold-sheers", title: "Linen Ripple Fold Sheers", html_title: "Linen Ripple Fold <em>Sheers</em>", cat: "curtains", cat_label: "CURTAINS & DRAPERY", motor: "manual", light: "sheer", space: "villa", material: "Belgian Linen Sheer", img: "assets/Curtains - Ripplefold Main & Sheer 03.png", gallery: ["assets/Belgian Linen Ripple Fold Sheers01.png", "assets/Belgian Linen Ripple Fold Sheers02.png", "assets/Belgian Linen Ripple Fold Sheers03.png", "assets/Belgian Linen Ripple Fold Sheers04.png", "assets/Belgian Linen Ripple Fold Sheers05.png"], summary: "Softens bright daylight and adds gentle daytime privacy with fluid wave folds.", description: "Lightweight sheer drapery that diffuses harsh sunlight while keeping rooms bright and airy.", specs: "Custom stitched to opening • Track or motorized compatible • Gentle fabric care." },
    { slug: "pinch-pleat-curtains", title: "Triple Pinch-Pleat Blackout Drapes", html_title: "Triple Pinch-Pleat Blackout <em>Drapes</em>", cat: "curtains", cat_label: "CURTAINS & DRAPERY", motor: "manual", light: "blackout", space: "villa", material: "Heavyweight Textured Blackout Weave", img: "assets/pinchpleat01.jpg", gallery: ["assets/Triple Pinch-Pleat Blackout Drapes01.png", "assets/Triple Pinch-Pleat Blackout Drapes02.png", "assets/Triple Pinch-Pleat Blackout Drapes03.png", "assets/Triple Pinch-Pleat Blackout Drapes04.png", "assets/Triple Pinch-Pleat Blackout Drapes05.png"], summary: "Classic tailored pleats that block light and frame bedrooms and living spaces.", description: "Structured pinch-at-the-top curtains tailored for bedrooms, media rooms, and formal lounges.", specs: "Made to measure • Blackout lining option • Gentle fabric care." },
    { slug: "roman-blinds-02", title: "Tailored Roman Shades", html_title: "Tailored Roman <em>Shades</em>", cat: "curtains", cat_label: "CURTAINS & DRAPERY", motor: "manual", light: "blackout", space: "villa", material: "Tailored Cotton-Linen Fabric", img: "assets/Roman Blinds 02.png", gallery: ["assets/Tailored Roman Shades01.png", "assets/Tailored Roman Shades02.png", "assets/Tailored Roman Shades03.png", "assets/Tailored Roman Shades04.png", "assets/Tailored Roman Shades05.png"], summary: "Soft horizontal folds that stack neatly for a clean, tailored window finish.", description: "Combines the warmth of fabric drapery with the compact fold of a Roman shade.", specs: "Made to measure • Smooth raise/lower mechanism • Gentle dusting." },
    { slug: "superior-roman-blinds", title: "Skylight Roman Blinds", html_title: "Skylight Roman <em>Blinds</em>", cat: "curtains", cat_label: "CURTAINS & DRAPERY", motor: "motorized", light: "sheer", space: "villa", material: "Fine Woven Linen & Dimout Lining", img: "assets/Skylights - Superior Roman Shades.png", gallery: ["assets/Skylights - Superior Roman Shades.png", "assets/Skylight Roman Blinds01.png", "assets/Skylight Roman Blinds02.png", "assets/Skylight Roman Blinds03.png", "assets/Skylight Roman Blinds04.png"], summary: "Refined Roman shading tailored for clean proportions and controlled light.", description: "Custom-crafted Roman blinds suited for bedrooms, living areas, and special openings.", specs: "Made to measure • Manual or motorized • Gentle care." },
    { slug: "bioclimatic-pergolas", title: "Bioclimatic Pergola", html_title: "Bioclimatic <em>Pergola</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "motorized", light: "blackout", space: "outdoor", material: "Powder-Coated Architectural Aluminium", img: "assets/BIOCLIMATIC PERGOLA 02.png", gallery: ["assets/Bioclimatic Pergola01.png", "assets/Bioclimatic Pergola02.png", "assets/Bioclimatic Pergola03.png", "assets/Bioclimatic Pergola04.png", "assets/Bioclimatic Pergola05.png"], summary: "Adjustable louvers let you balance sun, airflow, and shade for outdoor living.", description: "Architectural outdoor pergola engineered for patios, gardens, and poolside spaces across the UAE.", specs: "Site-measured structure • Adjustable louvers • Rinse with water as needed." },
    { slug: "fixed-pergola", title: "Wood-Finish Pergola", html_title: "Wood-Finish <em>Pergola</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "manual", light: "sunscreen", space: "outdoor", material: "Wood-Grain Coated Structural Aluminium", img: "assets/PERGOLA FIXED.png", gallery: ["assets/Wood-Finish Pergola01.png", "assets/Wood-Finish Pergola02.png", "assets/Wood-Finish Pergola03.png", "assets/Wood-Finish Pergola04.png", "assets/Wood-Finish Pergola05.png"], summary: "Fixed outdoor shade structure with a warm wood-look finish for patios and courtyards.", description: "Provides steady outdoor shading and clean architectural lines for villas and entryways.", specs: "Site-measured • Fixed shade profile • Low-maintenance exterior finish." },
    { slug: "retractable-awnings", title: "Motorized Folding Awning", html_title: "Motorized Folding <em>Awning</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "motorized", light: "sunscreen", space: "outdoor", material: "Solution-Dyed Acrylic Outdoor Canvas & Aluminium", img: "assets/AWNINGS.png", gallery: ["assets/Motorized Folding Awning01.png", "assets/Motorized Folding Awning02.png", "assets/Motorized Folding Awning03.png", "assets/Motorized Folding Awning04.png", "assets/Motorized Folding Awning05.png"], summary: "Extends for afternoon shade and retracts cleanly into a protective housing.", description: "Ideal for terraces, balconies, and outdoor seating where retractable shade is preferred.", specs: "Site-measured • Motorized extension • Retractable cassette protection." },
    { slug: "outdoor-fabric-elements", title: "Outdoor Sail Canopy", html_title: "Outdoor Sail <em>Canopy</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "manual", light: "sunscreen", space: "outdoor", material: "Architectural UV-Stabilized Tensile Mesh", img: "assets/OUT DOOR FIXED FABRIC ARCHITECTURAL ELEMENT.png", gallery: ["assets/Outdoor Sail Canopy01.png", "assets/Outdoor Sail Canopy02.png", "assets/Outdoor Sail Canopy03.png", "assets/Outdoor Sail Canopy04.png"], summary: "Tensioned outdoor shading designed for courtyards, walkways, and open decks.", description: "Creates shaded outdoor zones with clean architectural tension across residential and commercial sites.", specs: "Site-measured • Architectural outdoor fabric • Gentle wash care." },
    { slug: "specialized-shade-01", title: "Modern Shade Structure", html_title: "Modern Shade <em>Structure</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "manual", light: "sunscreen", space: "outdoor", material: "Architectural Coated Fabric & Steel Framing", img: "assets/ARCHITECTURAL SPECIALIZED SHADE ELEMENTS.jfif", gallery: ["assets/Modern Shade Structure01.png", "assets/Modern Shade Structure02.png", "assets/Modern Shade Structure03.png"], summary: "Tailored exterior shading built for custom outdoor layouts and strong sun exposure.", description: "Designed around site conditions to bring practical shade and clean geometry outdoors.", specs: "Custom site-fitted • Exterior grade • Periodic cleaning." },
    { slug: "specialized-shade-02", title: "Tensile Canopy", html_title: "Tensile <em>Canopy</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "motorized", light: "sunscreen", space: "outdoor", material: "High-Tensile Architectural Membrane", img: "assets/ARCHITECTURAL SPECIALIZED SHADE ELEMENTS 02.png", gallery: ["assets/Tensile Canopy01.png", "assets/Tensile Canopy02.png", "assets/Tensile Canopy03.png"], summary: "Sculptural outdoor canopy tailored for villas, seating areas, and open spaces.", description: "Combines outdoor shading performance with a refined architectural silhouette.", specs: "Custom measured • Exterior finish • Periodic cleaning." },
    { slug: "retractable-shade-sys", title: "Retractable Outdoor Shades", html_title: "Retractable Outdoor <em>Shades</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "motorized", light: "sunscreen", space: "outdoor", material: "Weather-Resistant Outdoor Sunscreen Mesh", img: "assets/RETRACTABLE SHADE.png", gallery: ["assets/Retractable Outdoor Shades01.png", "assets/Retractable Outdoor Shades02.png", "assets/Retractable Outdoor Shades03.png"], summary: "Smooth retractable exterior shade to help manage sun and glare on open spaces.", description: "Lower or retract on demand to suit shifting daylight across terraces and balconies.", specs: "Custom measured • Motorized control • Gentle care." },
    { slug: "retractable-skylight", title: "Retractable Glass Roof Shade", html_title: "Retractable Glass Roof <em>Shade</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "motorized", light: "sunscreen", space: "outdoor", material: "Pleated Weather-Rated Exterior Fabric & Aluminium", img: "assets/RETRACTABLE SKYLIGHT SHADES.png", gallery: ["assets/Retractable Glass Roof Shade01.png", "assets/Retractable Glass Roof Shade02.png", "assets/Retractable Glass Roof Shade03.png", "assets/Retractable Glass Roof Shade04.png", "assets/Retractable Glass Roof Shade05.png"], summary: "Retractable overhead shade system for glazed roofs and sunlit courtyards.", description: "Helps regulate overhead sun exposure while preserving open sky views when retracted.", specs: "Custom measured • Automated operation • Gentle care." },
    { slug: "sail-shade-canopy", title: "Fabric Sail Canopy", html_title: "Fabric Sail <em>Canopy</em>", cat: "pergolas", cat_label: "PERGOLAS & AWNINGS", motor: "manual", light: "sunscreen", space: "outdoor", material: "UV-Resistant HDPE Architectural Sail Fabric", img: "assets/SAIL SHADE.png", gallery: ["assets/Fabric Sail Canopy01.png", "assets/Fabric Sail Canopy02.png", "assets/Fabric Sail Canopy03.png", "assets/Fabric Sail Canopy04.png", "assets/Fabric Sail Canopy05.png"], summary: "Clean sail-form outdoor shading for gardens, decks, and family seating areas.", description: "Adds structured shade and a contemporary outdoor profile to patios and yards.", specs: "Custom fitted • Sun-resistant fabric • Gentle cleaning." },
    { slug: "acoustic-glass-partitions", title: "Double-Glazed Partition", html_title: "Double-Glazed <em>Partition</em>", cat: "partitions", cat_label: "OFFICE WORK STATIONS", motor: "manual", light: "sheer", space: "office", material: "Tempered Acoustic Glass & Anodized Aluminium", img: "assets/GLASS PARTITIONS 03.jfif", gallery: ["assets/Double-Glazed Partition01.png", "assets/Double-Glazed Partition02.png", "assets/Double-Glazed Partition03.png", "assets/Double-Glazed Partition04.png"], summary: "Divides offices and meeting rooms with clean glass lines and acoustic comfort.", description: "Keeps workspaces bright and connected while helping reduce sound transfer between zones.", specs: "Custom site-measured • Slimline framing • Glass & frame care." },
    { slug: "office-work-stations", title: "Modern Office Workstations", html_title: "Modern Office <em>Workstations</em>", cat: "partitions", cat_label: "OFFICE WORK STATIONS", motor: "manual", light: "sheer", space: "office", material: "Laminated Wood Desktops, Steel & Acoustic Felt", img: "assets/OFFICE WORK STATIONS.png", gallery: ["assets/Modern Office Workstations01.png", "assets/Modern Office Workstations02.png", "assets/Modern Office Workstations03.png", "assets/Modern Office Workstations04.png", "assets/Modern Office Workstations05.png"], summary: "Organized workstation setups tailored for focus, team flow, and clean layouts.", description: "Planned around your floor plan to support everyday office productivity and neat cable routing.", specs: "Custom layout • Acoustic screening options • Wipe-clean surfaces." },
    { slug: "carpet-flooring", title: "Commercial Carpet Flooring", html_title: "Commercial Carpet <em>Flooring</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "office", material: "High-Density Acoustic Nylon Carpet Tiles", img: "assets/CARPET FLOORING.jfif", gallery: ["assets/Commercial Carpet Flooring01.png", "assets/Commercial Carpet Flooring02.png", "assets/Commercial Carpet Flooring03.png", "assets/Commercial Carpet Flooring04.png", "assets/Commercial Carpet Flooring05.png"], summary: "Softens footsteps and room echo across offices, lounges, and commercial spaces.", description: "Durable flooring tailored to room dimensions for quiet, comfortable everyday traffic.", specs: "Measured to room • Commercial & interior grade • Vacuum regularly." },
    { slug: "tile-flooring", title: "Premium Stone-Finish Interior Tile Flooring", html_title: "Premium Stone-Finish Interior Tile <em>Flooring</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Matte Stone-Finish Porcelain Tile", img: "assets/TILE FLOORING.png", gallery: ["assets/Premium Stone-Finish Interior Tile Flooring01.png", "assets/Premium Stone-Finish Interior Tile Flooring02.png", "assets/Premium Stone-Finish Interior Tile Flooring03.png", "assets/Premium Stone-Finish Interior Tile Flooring04.png", "assets/Premium Stone-Finish Interior Tile Flooring05.png"], summary: "Stone-inspired interior tiles for clean, cohesive flooring across living spaces.", description: "Selected for a balanced natural look and practical everyday upkeep in residences and studios.", specs: "Measured to area • Stone-look finish • Neutral cleaner care." },
    { slug: "wood-flooring", title: "Engineered European Oak Wood Flooring", html_title: "Engineered European Oak Wood <em>Flooring</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "European Engineered Oak Hardwood", img: "assets/WOOD FLOORING.png", gallery: ["assets/Engineered European Oak Wood Flooring01.png", "assets/Engineered European Oak Wood Flooring02.png", "assets/Engineered European Oak Wood Flooring03.png", "assets/Engineered European Oak Wood Flooring04.png", "assets/Engineered European Oak Wood Flooring05.png"], summary: "Warm timber grain flooring crafted for villas, apartments, and feature rooms.", description: "Brings natural warmth and refined texture to interior floors across the UAE.", specs: "Measured to room • Wood finish options • Dry/damp wood care." },
    { slug: "ceiling-works", title: "Architectural Designer Ceiling Systems", html_title: "Architectural Designer Ceiling <em>Systems</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Architectural Aluminium & Acoustic Panels", img: "assets/CEILING WORKS.jfif", gallery: ["assets/Architectural Designer Ceiling Systems01.png", "assets/Architectural Designer Ceiling Systems02.png", "assets/Architectural Designer Ceiling Systems03.png", "assets/Architectural Designer Ceiling Systems04.png", "assets/Architectural Designer Ceiling Systems05.png"], summary: "Custom ceiling treatments that frame lighting and finish rooms cleanly.", description: "Tailored to your ceiling height and room layout for a cohesive architectural look.", specs: "Site-measured • Custom ceiling profile • Dust gently." },
    { slug: "fabric-baffle-ceiling", title: "Acoustic Fabric Baffle Ceiling System", html_title: "Acoustic Fabric Baffle Ceiling <em>System</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "office", material: "Sound-Absorbing Acoustic PET & Woven Fabric", img: "assets/FABRIC BAFELL CEILING..jfif", gallery: ["assets/Acoustic Fabric Baffle Ceiling System01.png", "assets/Acoustic Fabric Baffle Ceiling System02.png", "assets/Acoustic Fabric Baffle Ceiling System03.png", "assets/Acoustic Fabric Baffle Ceiling System04.png", "assets/Acoustic Fabric Baffle Ceiling System05.png"], summary: "Vertical ceiling baffles that help absorb sound and add clean overhead rhythm.", description: "Suited for open offices, studios, and spaces needing acoustic balance and visual polish.", specs: "Custom spaced • Acoustic fabric baffles • Light dusting." },
    { slug: "fabric-ceiling-pods-01", title: "Suspended Acoustic Fabric Ceiling Pods", html_title: "Suspended Acoustic Fabric Ceiling <em>Pods</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "office", material: "Acoustic Core Wrapped in Textured Fabric", img: "assets/FABRIC CEILING PODS 01.png", gallery: ["assets/Suspended Acoustic Fabric Ceiling Pods01.png", "assets/Suspended Acoustic Fabric Ceiling Pods02.png", "assets/Suspended Acoustic Fabric Ceiling Pods03.png", "assets/Suspended Acoustic Fabric Ceiling Pods04.png", "assets/Suspended Acoustic Fabric Ceiling Pods05.png"], summary: "Suspended fabric pods that soften sound and define zones overhead.", description: "A clean way to add acoustic warmth without covering the entire ceiling slab.", specs: "Custom layout • Suspended acoustic pods • Gentle dusting." },
    { slug: "fabric-ceiling-pods-02", title: "Curved Architectural Fabric Cloud Pods", html_title: "Curved Architectural Fabric Cloud <em>Pods</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Molded Acoustic Fibre & Architectural Textile", img: "assets/FABRIC CEILING PODS 02.jfif", gallery: ["assets/Curved Architectural Fabric Cloud Pods01.png", "assets/Curved Architectural Fabric Cloud Pods02.png", "assets/Curved Architectural Fabric Cloud Pods03.png", "assets/Curved Architectural Fabric Cloud Pods04.png", "assets/Curved Architectural Fabric Cloud Pods05.png"], summary: "Softly curved ceiling pods that bring gentle form and sound absorption.", description: "Ideal for lounges, meeting rooms, and interiors seeking curved architectural detail.", specs: "Custom fitted • Curved fabric profile • Gentle dusting." },
    { slug: "vertical-fabric-panels", title: "Acoustic Vertical Fabric Wall Panels", html_title: "Acoustic Vertical Fabric Wall <em>Panels</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "office", material: "Woven Upholstery Fabric over Acoustic Backing", img: "assets/FABRIC WALL PANELS VERTICAL ELEMENTS..jfif", gallery: ["assets/Acoustic Vertical Fabric Wall Panels01.png", "assets/Acoustic Vertical Fabric Wall Panels02.png", "assets/Acoustic Vertical Fabric Wall Panels03.png", "assets/Acoustic Vertical Fabric Wall Panels04.png", "assets/Acoustic Vertical Fabric Wall Panels05.png"], summary: "Vertical fabric wall panels that add texture and help calm room acoustics.", description: "Tailored to wall dimensions for offices, media rooms, and modern interiors.", specs: "Measured to wall • Vertical fabric panels • Soft brush or vacuum." },
    { slug: "gypsum-ceiling-works", title: "Custom Sculptural Gypsum Ceiling Works", html_title: "Custom Sculptural Gypsum Ceiling <em>Works</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Moisture-Resistant Gypsum Board & Steel Framing", img: "assets/GYPSM CEILING.jfif", gallery: ["assets/Custom Sculptural Gypsum Ceiling Works01.png", "assets/Custom Sculptural Gypsum Ceiling Works02.png", "assets/Custom Sculptural Gypsum Ceiling Works03.png", "assets/Custom Sculptural Gypsum Ceiling Works04.png", "assets/Custom Sculptural Gypsum Ceiling Works05.png"], summary: "Tailored gypsum coves, drops, and ceiling details built to your space.", description: "Crafted to conceal tracks and lighting cleanly with smooth architectural finishes.", specs: "Site-measured • Custom gypsum detailing • Dry/damp wipe as finished." },
    { slug: "mashrabiya-lattice", title: "Mashrabiya Laser-Cut Ceiling & Wall Screen", html_title: "Mashrabiya Laser-Cut Ceiling &amp; Wall <em>Screen</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "sunscreen", space: "villa", material: "Laser-Cut Wood Veneer / Powder-Coated Metal", img: "assets/MASHREBIYA CEILING AND WALL.png", gallery: ["assets/Mashrabiya Laser-Cut Ceiling & Wall Screen01.png", "assets/Mashrabiya Laser-Cut Ceiling & Wall Screen02.png", "assets/Mashrabiya Laser-Cut Ceiling & Wall Screen03.png", "assets/Mashrabiya Laser-Cut Ceiling & Wall Screen04.png", "assets/Mashrabiya Laser-Cut Ceiling & Wall Screen05.png"], summary: "Patterned architectural screens that filter light and add character to walls or ceilings.", description: "Custom-cut lattice screens that bring geometric depth and regional heritage to interiors.", specs: "Custom sized • Patterned architectural screen • Gentle dusting." },
    { slug: "shelves-and-cabinets", title: "Bespoke Architectural Joinery & Cabinets", html_title: "Bespoke Architectural Joinery &amp; <em>Cabinets</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Natural Wood Veneer & Matte Lacquered MDF", img: "assets/SHELFES AND CABINATES.jfif", gallery: ["assets/Bespoke Architectural Joinery & Cabinets01.png", "assets/Bespoke Architectural Joinery & Cabinets02.png", "assets/Bespoke Architectural Joinery & Cabinets03.png", "assets/Bespoke Architectural Joinery & Cabinets04.png", "assets/Bespoke Architectural Joinery & Cabinets05.png"], summary: "Custom-built shelving and cabinetry tailored to your room and storage needs.", description: "Designed around your available wall or niche space for clean, practical storage.", specs: "Measured to niche • Custom cabinetry • Wipe with a soft cloth." },
    { slug: "wall-wallpapers", title: "Textured Vinyl & Silk Wall Coverings", html_title: "Textured Vinyl &amp; Silk Wall <em>Coverings</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "manual", light: "blackout", space: "villa", material: "Textured Non-Woven Vinyl & Silk-Weave Backing", img: "assets/WALL PAPER WORKS.png", gallery: ["assets/Textured Vinyl & Silk Wall Coverings01.png", "assets/Textured Vinyl & Silk Wall Coverings02.png", "assets/Textured Vinyl & Silk Wall Coverings03.png", "assets/Textured Vinyl & Silk Wall Coverings04.png", "assets/Textured Vinyl & Silk Wall Coverings05.png"], summary: "Textured wall coverings that add subtle depth to feature walls, bedrooms, and lounges.", description: "Available in refined textures and tones to refresh walls without heavy renovation.", specs: "Measured to wall • Textured wall covering • Gentle care per finish." },
    { slug: "rolling-shutters", title: "Polycarbonate Security Rolling Shutters", html_title: "Polycarbonate Security Rolling <em>Shutters</em>", cat: "interiors", cat_label: "CEILINGS & WALLS", motor: "motorized", light: "sheer", space: "office", material: "Clear Polycarbonate Slats & Extruded Aluminium", img: "assets/Polycarbonate rolling shutters.png", gallery: ["assets/Polycarbonate rolling shutters.png"], summary: "Clear rolling shutters offering visibility and protection for storefronts and openings.", description: "Lets displays and spaces remain visible while providing a sturdy rolling barrier.", specs: "Site-measured • Rolling shutter system • Wipe clear panels gently." }
];

const DEFAULT_SETTINGS = {
    announcement_text: "UP TO 20% OFF ON ORDERS OF MORE THAN THREE ITEMS • FREE ON-SITE LASER MEASUREMENT & SWATCH TOUR ACROSS UAE • WHATSAPP US FOR INSTANT QUOTES ↗",
    whatsapp_number: "919493269315",
    contact_email: "naveedsait06@gmail.com",
    contact_phone: "+91 94932 69315",
    hero_kicker_1: "01 / 03 — RIPPLEFOLD DRAPERY",
    hero_title_1: "Light, <em>tailored.</em>",
    consult_heading: "Book a Design Visit",
    consult_body: "Need help choosing the right curtains, blinds, or outdoor shade? Book a one-on-one session with our team anywhere in the UAE. We bring real fabric samples to your place, check your windows and sunlight, and help you pick what looks and works best.",
    footer_summary: "Custom window blinds, motorized curtains, acoustic partitions, and architectural pergolas measured and installed across the UAE."
};

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000
};

app.use(cors({
    origin(origin, callback) {
        if (!origin || ALLOWED_ORIGINS.has(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));

app.use(express.json({ limit: "2mb" }));

app.use(session({
    name: "sns_sid",
    secret: process.env.SESSION_SECRET || "shads_secret_2026",
    resave: false,
    saveUninitialized: false,
    cookie: cookieOptions
}));

const mailTransporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    requireTLS: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const otpStore = new Map();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false },
    waitForConnections: true,
    connectionLimit: 10
});

async function initDatabase() {
    const conn = await pool.getConnection();
    try {
        await conn.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                phone VARCHAR(40) DEFAULT '',
                city VARCHAR(80) DEFAULT 'Dubai',
                address TEXT,
                preferred_currency VARCHAR(10) DEFAULT 'AED',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        await conn.query(`
            CREATE TABLE IF NOT EXISTS customer_inquiries (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                product_name VARCHAR(180) NOT NULL,
                category VARCHAR(80) DEFAULT '',
                notes TEXT,
                status VARCHAR(40) DEFAULT 'Measurement Requested',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        await conn.query(`
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                slug VARCHAR(120) NOT NULL UNIQUE,
                title VARCHAR(180) NOT NULL,
                html_title VARCHAR(220) DEFAULT '',
                cat VARCHAR(60) NOT NULL DEFAULT 'window-shades',
                cat_label VARCHAR(100) NOT NULL DEFAULT 'WINDOW SHADES',
                motor VARCHAR(40) DEFAULT 'motorized',
                light VARCHAR(40) DEFAULT 'sunscreen',
                space VARCHAR(40) DEFAULT 'villa',
                material VARCHAR(180) DEFAULT 'Custom Architectural Material',
                img VARCHAR(255) NOT NULL,
                gallery_json TEXT,
                summary TEXT,
                description TEXT,
                specs VARCHAR(255) DEFAULT 'Made to measure • Custom installation available',
                sort_order INT DEFAULT 0,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        await conn.query(`
            CREATE TABLE IF NOT EXISTS site_settings (
                setting_key VARCHAR(100) PRIMARY KEY,
                setting_value TEXT
            )
        `);

        const [prodCount] = await conn.query("SELECT COUNT(*) AS cnt FROM products");
        if (Number(prodCount[0].cnt) === 0) {
            for (let i = 0; i < SEED_PRODUCTS.length; i++) {
                const p = SEED_PRODUCTS[i];
                await conn.query(
                    `INSERT INTO products (slug, title, html_title, cat, cat_label, motor, light, space, material, img, gallery_json, summary, description, specs, sort_order)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [p.slug, p.title, p.html_title, p.cat, p.cat_label, p.motor, p.light, p.space, p.material, p.img, JSON.stringify(p.gallery || [p.img]), p.summary, p.description, p.specs, i + 1]
                );
            }
        }

        for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
            await conn.query(
                `INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)`,
                [key, val]
            );
        }

        console.log("MySQL connected & tables/seed data verified!");
    } finally {
        conn.release();
    }
}

async function getSiteSettings() {
    const [rows] = await pool.query("SELECT setting_key, setting_value FROM site_settings");
    const settings = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
        settings[r.setting_key] = r.setting_value;
    }
    return settings;
}

async function getAllProducts() {
    const [rows] = await pool.query("SELECT * FROM products ORDER BY sort_order ASC, id ASC");
    return rows.map((r) => {
        let gallery = [];
        try {
            gallery = r.gallery_json ? JSON.parse(r.gallery_json) : [r.img];
        } catch {
            gallery = [r.img];
        }
        if (!Array.isArray(gallery) || gallery.length === 0) gallery = [r.img];
        return {
            ...r,
            gallery
        };
    });
}

async function getCustomerData(userId) {
    const [users] = await pool.query(
        `SELECT id, full_name, email, phone, city, address, preferred_currency, created_at
         FROM users WHERE id = ?`,
        [userId]
    );
    if (!users.length) return null;

    const [inquiries] = await pool.query(
        `SELECT id, product_name, category, notes, status, created_at
         FROM customer_inquiries WHERE user_id = ? ORDER BY created_at DESC`,
        [userId]
    );

    return {
        ...users[0],
        is_admin: isAdminEmail(users[0].email),
        inquiries
    };
}

function resolveUserId(req) {
    if (req.session && req.session.userId) return req.session.userId;
    const headerId = req.headers["x-user-id"];
    if (headerId && !isNaN(Number(headerId))) return Number(headerId);
    return null;
}

async function requireAdmin(req, res, next) {
    try {
        const userId = resolveUserId(req);
        if (!userId) {
            return res.status(401).json({ error: "Authentication required." });
        }
        const [rows] = await pool.query("SELECT id, email FROM users WHERE id = ?", [userId]);
        if (!rows.length || !isAdminEmail(rows[0].email)) {
            return res.status(403).json({ error: "Admin access restricted to authorized accounts." });
        }
        req.adminUser = rows[0];
        next();
    } catch (err) {
        console.error("Admin check error:", err);
        res.status(500).json({ error: "Failed to verify admin privileges." });
    }
}

app.get("/api/site-data", async (req, res) => {
    try {
        const [products, settings] = await Promise.all([getAllProducts(), getSiteSettings()]);
        res.json({ products, settings });
    } catch (err) {
        console.error("Site data error:", err);
        res.status(500).json({ error: "Failed to load site data." });
    }
});

app.post("/api/auth/send-otp", async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || !String(email).includes("@")) {
            return res.status(400).json({ error: "Please enter a valid email address." });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        const expiresAt = Date.now() + 10 * 60 * 1000;

        otpStore.set(normalizedEmail, { code: otp, expiresAt });

        if (!process.env.BREVO_API_KEY) {
            return res.status(500).json({ error: "BREVO_API_KEY is missing in environment variables." });
        }

        const senderEmail = process.env.SMTP_USER || "naveedsait06@gmail.com";

        const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": process.env.BREVO_API_KEY,
                "content-type": "application/json"
            },
            body: JSON.stringify({
                sender: {
                    name: "Shads N Shadow",
                    email: senderEmail
                },
                to: [{ email: normalizedEmail }],
                subject: `${otp} is your Shads N Shadow verification code`,
                htmlContent: `
                    <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #eee;">
                        <h2 style="margin-top: 0;">Shads N Shadow</h2>
                        <p>Use the one-time verification code below to sign in to your account:</p>
                        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #f7f5f2; display: inline-block; margin: 12px 0;">
                            ${otp}
                        </div>
                        <p style="color: #666; font-size: 13px;">This code expires in 10 minutes. If you did not request this, you can safely ignore this email.</p>
                    </div>
                `
            })
        });

        if (!brevoRes.ok) {
            const errBody = await brevoRes.text();
            console.error("Brevo API error:", brevoRes.status, errBody);
            return res.status(500).json({ error: "Failed to send verification email." });
        }

        console.log(`OTP sent to ${normalizedEmail}`);
        res.json({ message: "One-time code sent!", email: normalizedEmail });
    } catch (err) {
        console.error("Send OTP error:", err);
        res.status(500).json({ error: "Failed to send verification email." });
    }
});

app.post("/api/auth/verify-otp", async (req, res) => {
    try {
        const { email, code } = req.body;
        if (!email || !code) {
            return res.status(400).json({ error: "Email and one-time code are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const record = otpStore.get(normalizedEmail);

        if (!record) {
            return res.status(400).json({ error: "No code found for this email. Please request a new code." });
        }
        if (Date.now() > record.expiresAt) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({ error: "This code has expired. Please click Send new code." });
        }
        if (record.code !== String(code).trim()) {
            return res.status(401).json({ error: "Incorrect one-time code. Please check your inbox and try again." });
        }

        otpStore.delete(normalizedEmail);

        const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
        if (rows.length > 0) {
            req.session.userId = rows[0].id;
            const customer = await getCustomerData(rows[0].id);
            return res.json({ status: "logged_in", user: customer });
        }

        const emailPrefix = normalizedEmail.split("@")[0].replace(/[._-]+/g, " ");
        const defaultName = emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
        const password_hash = await bcrypt.hash(`otp_${Math.random().toString(36).slice(2, 12)}`, 10);

        const [result] = await pool.query(
            `INSERT INTO users (full_name, email, password_hash, phone, city, address, preferred_currency)
             VALUES (?, ?, ?, '', 'Dubai', '', 'AED')`,
            [defaultName, normalizedEmail, password_hash]
        );

        req.session.userId = result.insertId;
        const customer = await getCustomerData(result.insertId);
        res.status(201).json({ status: "logged_in", user: customer });
    } catch (err) {
        console.error("Verify OTP error:", err);
        res.status(500).json({ error: "Server error verifying code." });
    }
});

app.post("/api/auth/register", async (req, res) => {
    try {
        const { full_name, email, password = "", phone = "", city = "Dubai", address = "", preferred_currency = "AED" } = req.body;
        if (!full_name || !email) {
            return res.status(400).json({ error: "Full name and email are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
        if (existing.length > 0) {
            return res.status(409).json({ error: "An account with this email already exists." });
        }

        const rawPassword = password && password.length >= 6 ? password : `otp_${Math.random().toString(36).slice(2, 12)}`;
        const password_hash = await bcrypt.hash(rawPassword, 10);

        const [result] = await pool.query(
            `INSERT INTO users (full_name, email, password_hash, phone, city, address, preferred_currency)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [full_name.trim(), normalizedEmail, password_hash, phone.trim(), city.trim(), address.trim(), preferred_currency]
        );

        req.session.userId = result.insertId;
        const customer = await getCustomerData(result.insertId);
        res.status(201).json({ message: "Account created!", user: customer });
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ error: "Server error while creating account." });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [normalizedEmail]);
        if (!rows.length) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        req.session.userId = user.id;
        const customer = await getCustomerData(user.id);
        res.json({ message: "Welcome back!", user: customer });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Server error during login." });
    }
});

app.get("/api/auth/me", async (req, res) => {
    try {
        const userId = resolveUserId(req);
        if (!userId) return res.status(200).json({ user: null });
        const customer = await getCustomerData(userId);
        res.json({ user: customer });
    } catch (err) {
        console.error("Session check error:", err);
        res.status(500).json({ error: "Failed to fetch profile." });
    }
});

app.put("/api/profile", async (req, res) => {
    try {
        const userId = resolveUserId(req);
        if (!userId) {
            return res.status(401).json({ error: "Please sign in first." });
        }

        const { full_name, phone, city, address, preferred_currency } = req.body;
        await pool.query(
            `UPDATE users
             SET full_name = COALESCE(?, full_name),
                 phone = COALESCE(?, phone),
                 city = COALESCE(?, city),
                 address = COALESCE(?, address),
                 preferred_currency = COALESCE(?, preferred_currency)
             WHERE id = ?`,
            [full_name, phone, city, address, preferred_currency, userId]
        );

        const customer = await getCustomerData(userId);
        res.json({ message: "Profile details saved!", user: customer });
    } catch (err) {
        console.error("Profile update error:", err);
        res.status(500).json({ error: "Failed to update profile." });
    }
});

app.post("/api/inquiries/toggle", async (req, res) => {
    try {
        const userId = resolveUserId(req);
        if (!userId) {
            return res.status(401).json({ error: "Please sign in to update your favourites." });
        }

        const { product_name, category = "", notes = "" } = req.body;
        if (!product_name) {
            return res.status(400).json({ error: "Product name is required." });
        }

        const trimmedName = product_name.trim();
        const [existing] = await pool.query(
            `SELECT id FROM customer_inquiries WHERE user_id = ? AND product_name = ? LIMIT 1`,
            [userId, trimmedName]
        );

        let saved = false;
        if (existing.length > 0) {
            await pool.query(
                `DELETE FROM customer_inquiries WHERE user_id = ? AND product_name = ?`,
                [userId, trimmedName]
            );
            saved = false;
        } else {
            await pool.query(
                `INSERT INTO customer_inquiries (user_id, product_name, category, notes)
                 VALUES (?, ?, ?, ?)`,
                [userId, trimmedName, category, notes]
            );
            saved = true;
        }

        const customer = await getCustomerData(userId);
        res.json({ saved, user: customer });
    } catch (err) {
        console.error("Toggle inquiry error:", err);
        res.status(500).json({ error: "Failed to toggle saved item." });
    }
});

app.get("/api/admin/overview", requireAdmin, async (req, res) => {
    try {
        const [products, settings, [users], [inquiries]] = await Promise.all([
            getAllProducts(),
            getSiteSettings(),
            pool.query(`SELECT id, full_name, email, phone, city, address, preferred_currency, created_at FROM users ORDER BY created_at DESC`),
            pool.query(`SELECT id, user_id, product_name, category, notes, status, created_at FROM customer_inquiries ORDER BY created_at DESC`)
        ]);

        const usersWithFavs = users.map((u) => ({
            ...u,
            is_admin: isAdminEmail(u.email),
            favourites: inquiries.filter((inq) => inq.user_id === u.id)
        }));

        res.json({
            stats: {
                total_products: products.length,
                total_customers: users.length,
                total_favourites: inquiries.length
            },
            products,
            settings,
            customers: usersWithFavs
        });
    } catch (err) {
        console.error("Admin overview error:", err);
        res.status(500).json({ error: "Failed to load admin overview." });
    }
});

app.post("/api/admin/products", requireAdmin, async (req, res) => {
    try {
        const {
            slug,
            title,
            html_title = "",
            cat = "window-shades",
            cat_label = "WINDOW SHADES",
            motor = "motorized",
            light = "sunscreen",
            space = "villa",
            material = "",
            img,
            gallery = [],
            summary = "",
            description = "",
            specs = "",
            sort_order = 99
        } = req.body;

        if (!title || !img) {
            return res.status(400).json({ error: "Product title and primary image path are required." });
        }

        const cleanSlug = (slug || title)
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        const cleanHtmlTitle = html_title.trim() || title.trim();
        const galleryArr = Array.isArray(gallery) && gallery.length ? gallery.filter(Boolean) : [img.trim()];

        const [result] = await pool.query(
            `INSERT INTO products (slug, title, html_title, cat, cat_label, motor, light, space, material, img, gallery_json, summary, description, specs, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                cleanSlug,
                title.trim(),
                cleanHtmlTitle,
                cat.trim(),
                cat_label.trim() || cat.trim().toUpperCase(),
                motor.trim(),
                light.trim(),
                space.trim(),
                material.trim() || "Custom Architectural Material",
                img.trim(),
                JSON.stringify(galleryArr),
                summary.trim(),
                description.trim(),
                specs.trim() || "Made to measure • Custom installation available",
                Number(sort_order) || 99
            ]
        );

        const products = await getAllProducts();
        res.status(201).json({ id: result.insertId, products });
    } catch (err) {
        console.error("Create product error:", err);
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "A product with this slug already exists." });
        }
        res.status(500).json({ error: "Failed to create product." });
    }
});

app.put("/api/admin/products/:id", requireAdmin, async (req, res) => {
    try {
        const prodId = Number(req.params.id);
        const {
            slug,
            title,
            html_title,
            cat,
            cat_label,
            motor,
            light,
            space,
            material,
            img,
            gallery,
            summary,
            description,
            specs,
            sort_order
        } = req.body;

        const galleryJson = Array.isArray(gallery) ? JSON.stringify(gallery.filter(Boolean)) : null;

        await pool.query(
            `UPDATE products
             SET slug = COALESCE(?, slug),
                 title = COALESCE(?, title),
                 html_title = COALESCE(?, html_title),
                 cat = COALESCE(?, cat),
                 cat_label = COALESCE(?, cat_label),
                 motor = COALESCE(?, motor),
                 light = COALESCE(?, light),
                 space = COALESCE(?, space),
                 material = COALESCE(?, material),
                 img = COALESCE(?, img),
                 gallery_json = COALESCE(?, gallery_json),
                 summary = COALESCE(?, summary),
                 description = COALESCE(?, description),
                 specs = COALESCE(?, specs),
                 sort_order = COALESCE(?, sort_order)
             WHERE id = ?`,
            [
                slug,
                title,
                html_title,
                cat,
                cat_label,
                motor,
                light,
                space,
                material,
                img,
                galleryJson,
                summary,
                description,
                specs,
                sort_order !== undefined ? Number(sort_order) : null,
                prodId
            ]
        );

        const products = await getAllProducts();
        res.json({ products });
    } catch (err) {
        console.error("Update product error:", err);
        res.status(500).json({ error: "Failed to update product." });
    }
});

app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
    try {
        const prodId = Number(req.params.id);
        await pool.query("DELETE FROM products WHERE id = ?", [prodId]);
        const products = await getAllProducts();
        res.json({ products });
    } catch (err) {
        console.error("Delete product error:", err);
        res.status(500).json({ error: "Failed to delete product." });
    }
});

app.put("/api/admin/settings", requireAdmin, async (req, res) => {
    try {
        const updates = req.body || {};
        for (const [key, value] of Object.entries(updates)) {
            if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) {
                await pool.query(
                    `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
                     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
                    [key, String(value ?? "")]
                );
            }
        }
        const settings = await getSiteSettings();
        res.json({ settings });
    } catch (err) {
        console.error("Update settings error:", err);
        res.status(500).json({ error: "Failed to save site settings." });
    }
});

app.delete("/api/admin/favourites/:id", requireAdmin, async (req, res) => {
    try {
        const favId = Number(req.params.id);
        await pool.query("DELETE FROM customer_inquiries WHERE id = ?", [favId]);
        res.json({ success: true });
    } catch (err) {
        console.error("Admin delete favourite error:", err);
        res.status(500).json({ error: "Failed to remove favourite entry." });
    }
});

app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("sns_sid", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/"
        });
        res.json({ message: "Signed out." });
    });
});

initDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Shads N Shadow Auth Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to connect to MySQL:", err.message);
    });