"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./catering-icons";
import { useLocalSandboxFlag } from "../lib/local-checkout-mode";
import { withSandboxFlag } from "../data/local-checkout-mode";

export type SitePage = "home" | "contact" | "faq" | "checkout" | "service";

const sectionLinks = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About Us", icon: "people" },
  { id: "occasions", label: "Catering Packages", icon: "calendar" },
  { id: "daily-lunch-plan", label: "Daily Lunch Plan", icon: "menu" },
  { id: "curry-plans", label: "Curry Plans", icon: "menu" },
  { id: "signature-trays", label: "Signature Trays", icon: "lotus" },
  { id: "a-la-carte", label: "À La Carte Trays", icon: "menu" },
  { id: "ordering-partners", label: "Order via Partners", icon: "cart" },
] as const;

export function SiteNavigation({ currentPage = "home" }: { currentPage?: SitePage }) {
  const sandbox = useLocalSandboxFlag();
  return <NavigationLinks currentPage={currentPage} sandbox={sandbox} />;
}

export function SiteNavigationFallback({ currentPage = "home" }: { currentPage?: SitePage }) {
  return <NavigationLinks currentPage={currentPage} sandbox={false} />;
}

function NavigationLinks({ currentPage, sandbox }: { currentPage: SitePage; sandbox: boolean }) {
  const [activeSection, setActiveSection] = useState("home");
  useEffect(() => {
    if (currentPage !== "home") return;
    let timer: ReturnType<typeof setTimeout>;
    const updateFromScroll = () => {
      // Use actual page positions: navigation order differs from section order.
      const sections = sectionLinks.map(({ id }) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top }))
        .filter((section): section is { id: typeof sectionLinks[number]["id"]; top: number } => section.top !== undefined && section.top <= 120)
        .sort((a, b) => b.top - a.top);
      setActiveSection(sections[0]?.id ?? "home");
    };
    const updateFromHash = () => {
      const id = window.location.hash.slice(1);
      if (sectionLinks.some((section) => section.id === id)) setActiveSection(id);
      else updateFromScroll();
    };
    const onScroll = () => {
      clearTimeout(timer);
      // Keep the clicked item highlighted while smooth anchor scrolling settles.
      timer = setTimeout(updateFromScroll, 180);
    };
    updateFromHash();
    window.addEventListener("hashchange", updateFromHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", updateFromHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [currentPage]);
  const href = (path: string) => withSandboxFlag(path, sandbox);
  return (
    <nav className="side-nav" aria-label="Main navigation">
      {sectionLinks.map((section) => {
        const active = currentPage === "home" && activeSection === section.id;
        return <Link key={section.id} className={active ? "nav-active" : undefined} aria-current={active ? "location" : undefined} href={href(`/#${section.id}`)} onClick={(event) => {
          if (currentPage === "home" && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setActiveSection(section.id);
        }}><Icon name={section.icon} /><span>{section.label}</span></Link>;
      })}
      <a href="https://www.srivaripleasanton.com/#menu"><Icon name="menu" /><span>Our Menus</span></a>
      <Link className={currentPage === "faq" ? "nav-active" : undefined} aria-current={currentPage === "faq" ? "page" : undefined} href={href("/faq")}><Icon name="question" /><span>Catering FAQs</span></Link>
      <Link className={currentPage === "contact" ? "nav-active" : undefined} aria-current={currentPage === "contact" ? "page" : undefined} href={href("/contact")}><Icon name="mail" /><span>Contact Us</span></Link>
    </nav>
  );
}
