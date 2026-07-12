"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import toast from "react-hot-toast";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number should be at least 10 digits"),
  service: z.string().min(1, "Please select a service"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

const services = [
  "Website Development",
  "App Development",
  "Social Media Marketing",
  "Social Media Management",
  "Logo Designing",
  "Logo Animation",
  "AI Automation",
  "UI/UX Design",
];

export default function LeadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cardRef = useRef(null);
  
  // Framer Motion zero-render high-performance tilt tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const rotateX = useSpring(useTransform(mouseY, [-250, 250], [14, -14]), { damping: 22, stiffness: 220 });
  const rotateY = useSpring(useTransform(mouseX, [-250, 250], [-14, 14]), { damping: 22, stiffness: 220 });
  
  const shinyX = useMotionValue(50);
  const shinyY = useMotionValue(50);
  const specularBg = useTransform([shinyX, shinyY], ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0) 60%)`);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const loadingToast = toast.loading("Sending your request...");
    
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to submit");
      
      toast.success("Request sent successfully! We'll be in touch soon.", { id: loadingToast });
      reset();
    } catch (error) {
      toast.error("Failed to send request. Please try again.", { id: loadingToast });
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    mouseX.set(e.clientX - rect.left - width / 2);
    mouseY.set(e.clientY - rect.top - height / 2);

    shinyX.set(((e.clientX - rect.left) / width) * 100);
    shinyY.set(((e.clientY - rect.top) / height) * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    shinyX.set(50);
    shinyY.set(50);
  };

  return (
    <section className="py-12 px-6 md:px-12 max-w-xl mx-auto relative z-10" id="contact">
      {/* Shimmer sweep keyframes */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shine-sweep {
          0% { transform: translate(-100%, -100%) rotate(-45deg); }
          100% { transform: translate(100%, 100%) rotate(-45deg); }
        }
        .platinum-shimmer-sweep {
          position: relative;
          overflow: hidden;
        }
        .platinum-shimmer-sweep::after {
          content: '';
          position: absolute;
          top: 0; left: 0; width: 200%; height: 200%;
          background: linear-gradient(
            to bottom right,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0) 40%,
            rgba(255, 255, 255, 0.40) 50%,
            rgba(255, 255, 255, 0) 60%,
            rgba(255, 255, 255, 0) 100%
          );
          transform: translate(-100%, -100%) rotate(-45deg);
          animation: shine-sweep 8s infinite linear;
          pointer-events: none;
        }
      `}} />

      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="platinum-shimmer-sweep rounded-[2rem] p-6 md:p-8 shadow-2xl transition-all duration-300 select-none border"
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.06) 100%), var(--theme-card-bg, rgba(255,255,255,0.72))",
          borderColor: "rgba(255, 255, 255, 0.22)",
          boxShadow: `0 25px 50px rgba(0, 0, 0, 0.18), inset 0 1px 2px rgba(255, 255, 255, 0.45)`,
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)"
        }}
      >
        {/* Dynamic Specular Spotlight Shine Overlay */}
        <motion.div 
          className="absolute inset-0 rounded-[2rem] pointer-events-none opacity-30 mix-blend-overlay transition-opacity duration-300"
          style={{
            background: specularBg
          }}
        />

        <div className="text-center mb-6 relative z-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2 transition-colors duration-300" style={{ color: "var(--theme-text)" }}>
            Start Your Project
          </h2>
          <p className="text-sm transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
            Ready to build something extraordinary? Let's talk about your vision.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>Name</label>
              <input
                {...register("name")}
                className="w-full premium-input rounded-xl px-4 py-2.5 outline-none transition-all font-sans text-sm"
                style={{
                  color: "var(--theme-text)",
                }}
                placeholder="John Doe"
              />
              {errors.name && <p className="text-red-500 text-[10px] mt-0.5">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>Email</label>
              <input
                {...register("email")}
                className="w-full premium-input rounded-xl px-4 py-2.5 outline-none transition-all font-sans text-sm"
                style={{
                  color: "var(--theme-text)",
                }}
                placeholder="john@example.com"
              />
              {errors.email && <p className="text-red-500 text-[10px] mt-0.5">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>Phone</label>
              <input
                {...register("phone")}
                className="w-full premium-input rounded-xl px-4 py-2.5 outline-none transition-all font-sans text-sm"
                style={{
                  color: "var(--theme-text)",
                }}
                placeholder="+1 (555) 000-0000"
              />
              {errors.phone && <p className="text-red-500 text-[10px] mt-0.5">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>Service Required</label>
              <select
                {...register("service")}
                className="w-full premium-input rounded-xl px-4 py-2.5 outline-none transition-all font-sans text-sm cursor-pointer"
                style={{
                  color: "var(--theme-text)",
                }}
              >
                <option value="" style={{ background: "var(--theme-card-bg, #fff)", color: "var(--theme-text)" }}>Select a service...</option>
                {services.map((s) => (
                  <option key={s} value={s} style={{ background: "var(--theme-card-bg, #fff)", color: "var(--theme-text)" }}>{s}</option>
                ))}
              </select>
              {errors.service && <p className="text-red-500 text-[10px] mt-0.5">{errors.service.message}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>Message</label>
            <textarea
              {...register("message")}
              rows={3}
              className="w-full premium-input rounded-xl px-4 py-2.5 outline-none transition-all resize-none font-sans text-sm"
              style={{
                color: "var(--theme-text)",
              }}
              placeholder="Tell us about your project..."
            />
            {errors.message && <p className="text-red-500 text-[10px] mt-0.5">{errors.message.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl py-3 font-semibold transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer shadow-lg shadow-black/5"
            style={{
              backgroundColor: "var(--theme-text)",
              color: "var(--theme-bg, #ffffff)",
            }}
          >
            {isSubmitting ? "Sending..." : "Submit Request"}
          </button>
        </form>
      </motion.div>
    </section>
  );
}
