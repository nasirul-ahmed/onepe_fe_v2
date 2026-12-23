"use client";

import React from "react";
import { motion } from "framer-motion";
import { Bell, Moon, Sun, ChevronRight, Phone, Mail } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import ContentLayout from "@/components/ContentLayout";
import { cn } from "@/lib/utils";
import styles from "@/styles/pages/profile.module.css";
import Switch from "@/components/Switch";
import { useLogout, useUserProfile } from "@/hooks/useAuth";
import { useNavigation } from "@/hooks/useNavigate";
import { useAuthStore } from "@/store/auth-store";
import { ProfileIcon5 } from "@/components/ProfileIcons";
import { ROUTE_PATHS } from "@/config/routes";

export default function ProfileContent() {
  const { theme, toggleTheme } = useTheme();
  const { navigate } = useNavigation();
  const { data: user, isLoading: isUserLoading } = useUserProfile();
  const { mutate: logout } = useLogout();
  const onLogout = useAuthStore().onLogout;

  const handleSignOut = async () => {
    // first lets clear all from frontend side
    onLogout();
    logout();
  };

  const handleProfileMenuItems = (
    e: React.MouseEvent<HTMLButtonElement>,
    route: string,
  ) => {
    e?.stopPropagation();
    navigate(route);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  // Only destinations that exist. Security, Offers and Refer & Earn return when their screens are built.
  const profileMenuItems = [
    {
      icon: Bell,
      label: "Manage Notifications",
      route: ROUTE_PATHS.MANAGE_NOTIFICATIONS,
    },
  ];

  const fullName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    (isUserLoading ? "Loading..." : "User");

  return (
    <ContentLayout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={styles.container}
      >
        {/* Profile Header */}
        <motion.div
          variants={itemVariants}
          className={cn(styles.profileHeader, "classicShadow bg-surface-1")}
        >
          <div className={styles.profileHeaderTop}>
            <div className={styles.userInfo}>
              <div className={styles.avatarContainer}>
                <ProfileIcon5 />
              </div>
              <div className={styles.userDetails}>
                <h2 className={styles.userName}>{fullName}</h2>
              </div>
            </div>
          </div>

          {/* User Details */}
          <div className={styles.contactDetails}>
            {user?.email && (
              <div className={styles.contactItem}>
                <Mail className={styles.contactIcon} />
                <div>
                  <p className={styles.contactValue}>{user?.email}</p>
                  <p className={styles.contactLabel}>Email Address</p>
                </div>
              </div>
            )}

            <div className={styles.contactItem}>
              <Phone className={styles.contactIcon} />
              <div>
                <p className={styles.contactValue}>{user?.phone || ""}</p>
                <p className={styles.contactLabel}>Mobile Number</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Theme Toggle */}
        <motion.div
          variants={itemVariants}
          className={cn(styles.themeToggle, "bg-surface-1")}
        >
          <div className={styles.themeToggleContent}>
            <div className={styles.themeToggleLeft}>
              {theme === "dark" ? (
                <Moon className={styles.themeIcon} />
              ) : (
                <Sun className={styles.themeIcon} />
              )}
              <div>
                <h3 className={styles.themeTitle}>Theme</h3>
                <p className={styles.themeDescription}>
                  {theme === "dark" ? "Dark mode is on" : "Light mode is on"}
                </p>
              </div>
            </div>
            <div className="h-full">
              <Switch
                aria-label="Dark mode"
                checked={theme === "dark"}
                onChange={toggleTheme}
              />
            </div>
          </div>
        </motion.div>

        {/* Menu Items */}
        <motion.div variants={itemVariants} className={styles.menuSection}>
          <h3 className={styles.menuSectionTitle}>Settings & Preferences</h3>
          <div className={styles.menuItems}>
            {profileMenuItems.map((item, index) => (
              <motion.button
                key={index}
                whileTap={{ scale: 0.98 }}
                className={styles.menuItem}
                onClick={(e) => handleProfileMenuItems(e, item.route)}
              >
                <div className={styles.menuItemLeft}>
                  <item.icon className={styles.menuItemIcon} />
                  <span className={styles.menuItemLabel}>{item.label}</span>
                </div>
                <div className={styles.menuItemRight}>
                  <ChevronRight className={styles.menuItemChevron} />
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className={cn(styles.actionButtons, "pt-2")}
        >
          <motion.button
            whileTap={{ scale: 0.98 }}
            className={styles.signOutButton}
            onClick={handleSignOut}
          >
            Sign Out
          </motion.button>
        </motion.div>
      </motion.div>
    </ContentLayout>
  );
}
