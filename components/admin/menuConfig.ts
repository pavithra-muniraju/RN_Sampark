import {
  FileText,
  GitMerge, GraduationCap,
  LayoutGrid,
  LineChart,
  Map,
  Network,
  Package,
  Settings,
  TrendingUp,
  UserCircle,
  Users
} from "lucide-react-native";

export const MENU_ITEMS = [
  // Mapped to real route
  { id: "overview", label: "Overview", icon: LayoutGrid, route: "/dashboard" }, 
  
  {
    id: "teams", label: "Teams", icon: Users,
    children: [
      { id: "users", label: "Users", route: "/Teams/User" }, 
      { id: "rewards", label: "Reward & Recognition", route: "/coming-soon" },
      { id: "scorecard", label: "Score Card", route: "/coming-soon" },
      { id: "attendance", label: "Attendance", route: "/Teams/Attendance" },
      { id: "activity", label: "Team Activity", route: "/Teams/TeamActivity" },
    ],
  },
  {
    id: "logs", label: "View Logs", icon: FileText,
    children: [
      // Changed from "/coming-soon" to actual routes
      { id: "viewUploadLogs", label: "View Upload Logs", route: "/logs/upload-logs" },
      { id: "viewDownloadLogs", label: "View Download Logs", route: "/logs/download-logs" },
    ]
  },
  { id: "hgpd", label: "HGPD", icon: Network, route: "/coming-soon" },
  { 
    id: "workzones", label: "Workzones", icon: Map, 
    children: [
      // { id: "all-routes", label: "All routes", route: "/coming-soon" },
      // { id: "user-workzone", label: "User Workzone", route: "/coming-soon" },
      // Mapped to the real route we just built!
      { id: "beat-plan", label: "Beat Plan", route: "/workzones/beat-plan" }, 
    ]
  },
   {
    id: "customers", label: "Customers", icon: UserCircle,
    children: [
      { id: "allCustomers", label: "All Customers", route: "/customers/all-customers" },
      { id: "customerAttributes", label: "Customer Attributes", route: "/customers/customer-attributes" },
    ]
  },
  { id: "sales", label: "Sales", icon: TrendingUp, route: "/coming-soon" },
  {
    id: "products", label: "Products", icon: Package,
    children: [
      { id: "productSkus", label: "Product SKU's", route: "/coming-soon" },
      { id: "productAttributes", label: "Product Attributes", route: "/coming-soon" },
    ]
  },
  { id: "workflows", label: "Workflows", icon: GitMerge, route: "/coming-soon" },
  { id: "learn", label: "Learn & Demo", icon: GraduationCap, route: "/coming-soon" },
  { id: "insights", label: "Insights", icon: LineChart, route: "/coming-soon" },
  { id: "settings", label: "Settings", icon: Settings, route: "/coming-soon" },
];