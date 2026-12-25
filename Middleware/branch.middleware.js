
// import User from "../Model/register.model.js";

// export const branchMiddleware = async (req, res, next) => {
//   try {
//     const userId = req.user?.id || req.user?._id;

//     if (!userId) {
//       return res.status(401).json({
//         msg: "Authentication required.",
//       });
//     }

//     const user = await User.findById(userId)
//       .select("_id fullname email role branch isActive")
//       .lean();

//     if (!user) {
//       return res.status(401).json({
//         msg: "User not found.",
//       });
//     }

//     if (user.isActive === false) {
//       return res.status(403).json({
//         msg: "Your account is inactive.",
//       });
//     }

//     if (!user.branch?.trim()) {
//       return res.status(403).json({
//         msg: "Your account has no assigned branch.",
//       });
//     }

//     req.branch = user.branch.trim();
//     req.user.branch = req.branch;

//     next();
//   } catch (error) {
//     console.error("BRANCH MIDDLEWARE ERROR:", error);

//     return res.status(500).json({
//       msg: "Unable to verify branch.",
//     });
//   }
// };




import User from "../Model/register.model.js";
import branchModel from "../Model/branch.model.js";

export const branchMiddleware = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        msg: "Authentication required.",
      });
    }

    const user = await User.findById(userId)
      .select("_id fullname email role branch isActive")
      .lean();

    if (!user) {
      return res.status(401).json({
        msg: "User not found.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        msg: "Your account is inactive.",
      });
    }

    let effectiveBranch = user.branch?.trim();

    // Managers can work with any branch selected in the dropdown.
    if (user.role?.toLowerCase() === "manager") {
      const selectedBranchId = req.headers["x-selected-branch"];

      if (!selectedBranchId) {
        return res.status(400).json({
          msg: "Please select a branch.",
        });
      }

      const selectedBranch = await branchModel.findById(
        selectedBranchId
      ).select("_id branch branchCode").lean();

      if (!selectedBranch) {
        return res.status(404).json({
          msg: "Selected branch not found.",
        });
      }

      // Store the branch name to match existing database records.
      effectiveBranch = selectedBranch.branch;
      req.selectedBranchId = selectedBranch._id;
    }

    if (!effectiveBranch) {
      return res.status(403).json({
        msg: "Your account has no assigned branch.",
      });
    }

    req.branch = effectiveBranch;
    // req.user.branch = effectiveBranch;

    next();
  } catch (error) {
    console.error("BRANCH MIDDLEWARE ERROR:", error);

    return res.status(500).json({
      msg: "Unable to verify branch.",
    });
  }
};
