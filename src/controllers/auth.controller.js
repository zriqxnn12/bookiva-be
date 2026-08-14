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
    console.log(error);
    throw {
      status: 500,
      message: error,
    };
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);
    return successResponse(res, 200, "login success", result);
  } catch (error) {
    console.log(error);
    throw {
      status: 500,
      message: error,
    };
  }
};
