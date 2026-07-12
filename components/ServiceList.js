"use client";

import { motion } from "framer-motion";
import { Code, Smartphone, Share2, TrendingUp, PenTool, Video, Cpu, Layout } from "lucide-react";

const services = [
  {
    title: "Website Development",
    description: "High-performance, futuristic 3D web applications tailored for your brand.",
    icon: <Code className="w-8 h-8 text-black" />,
  },
  {
    title: "App Development",
    description: "Sleek, intuitive, and powerful mobile applications for iOS and Android.",
    icon: <Smartphone className="w-8 h-8 text-black" />,
  },
  {
    title: "Social Media Marketing",
    description: "Data-driven campaigns to maximize your reach and conversions.",
    icon: <Share2 className="w-8 h-8 text-black" />,
  },
  {
    title: "Social Media Management",
    description: "Consistent, high-quality content to organically increase your online presence.",
    icon: <TrendingUp className="w-8 h-8 text-black" />,
  },
  {
    title: "Logo Designing",
    description: "Minimalist, modern, and memorable brand identities.",
    icon: <PenTool className="w-8 h-8 text-black" />,
  },
  {
    title: "Logo Animation",
    description: "Bring your brand to life with dynamic 2D and 3D logo animations.",
    icon: <Video className="w-8 h-8 text-black" />,
  },
  {
    title: "AI Automation",
    description: "Streamline your business operations with intelligent AI integrations.",
    icon: <Cpu className="w-8 h-8 text-black" />,
  },
  {
    title: "UI/UX Design",
    description: "User-centric design focusing on aesthetics and frictionless experiences.",
    icon: <Layout className="w-8 h-8 text-black" />,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.97, y: 15 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } 
  },
};
 
export default function ServiceList() {
  return (
    <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto relative z-10" id="services">
      <div className="text-center mb-16">
        <motion.h2 
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl md:text-5xl font-bold tracking-tight mb-4 transition-colors duration-300"
          style={{ color: "var(--theme-text)" }}
        >
          Our <span style={{ opacity: 0.7 }}>Services</span>
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mx-auto text-lg transition-colors duration-300"
          style={{ color: "var(--theme-text-muted)" }}
        >
          We build digital experiences that define the future. Elevate your brand with our premium suite of solutions.
        </motion.p>
      </div>
 
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {services.map((service, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -5, boxShadow: "0 20px 40px rgba(0,0,0,0.06)" }}
            className="border rounded-3xl p-8 transition-colors duration-300 group"
            style={{
              backgroundColor: "var(--theme-card-bg, rgba(255,255,255,0.94))",
              borderColor: "rgba(128, 128, 128, 0.15)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)"
            }}
          >
            <div className="bg-slate-100 rounded-2xl w-16 h-16 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm" style={{ color: "var(--background)" }}>
              {service.icon}
            </div>
            <h3 className="text-xl font-semibold mb-3 transition-colors duration-300" style={{ color: "var(--theme-text)" }}>{service.title}</h3>
            <p className="leading-relaxed text-sm transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
              {service.description}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
