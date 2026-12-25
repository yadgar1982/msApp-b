
import jwt from "jsonwebtoken";
// import rateLimit from "express-rate-limit";

// Identify Manager account by role
export const isYadgarAccount = (user) => {
  return String(user?.role || "").trim().toLowerCase() === "manager";
};




export const verifyToken = (req, res, next) => {
  try {
    const token = req.cookies.authToken;

    console.log("Authentication cookie received:", Boolean(token));

    if (!token) {
      return res.status(401).json({
        msg: "Unauthorized. Token missing.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (err) {
    console.log("JWT Error:", err.message);

    return res.status(401).json({
      msg: "Invalid or expired token.",
    });
  }
};

// Allow Admin
export const isAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      msg: "Access Denied: Not authorized",
    });
  }

  next();
};

// Allow only the special Yadgar account
export const isYadgar = (req, res, next) => {
  if (!isYadgarAccount(req.user)) {
    return res.status(403).json({
      msg: "Access denied: Manager only",
    });
  }

  next();
};

// Check global branch access
export const hasGlobalBranchAccess = (req) => {
  return isYadgarAccount(req.user);
};

// Allow only Power users (including tech.yadgar)
export const isPower = (req, res, next) => {
  if (req.user?.role !== "power") {
    return res.status(403).json({
      msg: "Access denied: Power only",
    });
  }

  next();
};

// Allow only regular users
export const isUser = (req, res, next) => {
  if (req.user?.role !== "user") {
    return res.status(403).json({
      message: "Access denied: Not authorized",
    });
  }

  next();
};

// Allow Admin or Power users
export const isAdminOrPower = (req, res, next) => {
  const role = req.user?.role;

  if (role !== "admin" && role !== "power") {
    return res.status(403).json({
      msg: "Access denied: Admin or Power only",
    });
  }

  next();
};



// Allow Admin, Power, and Manager
export const isAdminPowerOrManager = (req, res, next) => {
  const role = String(req.user?.role || "").trim().toLowerCase();

  if (!["admin", "power", "manager"].includes(role)) {
    return res.status(403).json({
      msg: "Access denied: Admin, Power, or Manager only",
    });
  }

  next();
};

export const verifyAttendanceToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({
        msg: "Employee verification required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.purpose !== "attendance" || !decoded.employeeId) {
      return res.status(401).json({
        msg: "Invalid attendance verification",
      });
    }

    req.attendanceEmployeeId = decoded.employeeId;
    next();
  } catch (error) {
    return res.status(401).json({
      msg: "Attendance verification expired. Verify again.",
    });
  }
};
