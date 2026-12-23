"use client";

import React, { Suspense, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowLeft, Search, Home, Loader2 } from "lucide-react";
import Button from "@/components/Button";
import { useNavigation } from "@/hooks/useNavigate";
import ROUTES from "@/config/routes";

function NotFoundPageContent() {
  // 🔑 This will now execute safely only on real client browsers!
  const { navigate, goBack } = useNavigation();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="h-full overflow-y-auto flex bg-background">
      <motion.div
        className="m-auto p-4 sm:px-6 w-full max-w-2xl"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center">
          <motion.div
            className="mb-6 flex justify-center"
            variants={itemVariants}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-4 bg-primary/10 dark:bg-primary/20 rounded-full"
            >
              <Search className="w-12 h-12 text-primary" />
            </motion.div>
          </motion.div>

          <motion.h1
            className="text-4xl sm:text-5xl font-bold text-on-background mb-3"
            variants={itemVariants}
          >
            Page Not Found
          </motion.h1>

          <motion.p
            className="text-lg text-on-background/70 mb-4"
            variants={itemVariants}
          >
            {`Sorry, the page you're looking for doesn't exist or has been moved.
            Let's get you back on track!`}
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            variants={itemVariants}
          >
            <div className="w-full sm:w-auto">
              <Button
                onClick={() => navigate(ROUTES.HOME.path)}
                variant="primary"
                size="lg"
                className="w-full gap-2"
              >
                <Home className="w-5 h-5" />
                Go to Home
              </Button>
            </div>
            <Button
              onClick={() => goBack()}
              icon={ArrowLeft}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Go Back
            </Button>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
}

export default function NotFound() {
  return <NotFoundPageContent />;
}
