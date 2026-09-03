import { generateToken } from "../helper/jwt.helper.js";
import { successResponse } from "../helper/response.js";
import { loginUser, registerUser } from "../services/auth.service.js";

export const register = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    const { newUser, token } = await registerUser({
      email,
      password,
      name,
      phone,
    });

    return successResponse(res, 201, "Register success", {
      user: newUser,
      token: token,
    });
  } catch (error) {
    throw error;
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);
    return successResponse(res, 200, "login success", result);
  } catch (error) {
    throw error;
  }
};

export const googleCallback = async (req, res) => {
  try {
    const token = generateToken(req.user.id);
    res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
  } catch (error) {
    res.redirect(`${process.env.CLIENT_URL}/login?error=server_error`);
  }
};

export const getMe = async (req, res) => {
  try {
    return successResponse(res, 200, {
      user: req.user,
    });
  } catch (error) {
    throw error;
  }
};
