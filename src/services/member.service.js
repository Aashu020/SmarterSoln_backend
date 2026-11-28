import { memberRepository } from "../repositories/member.repository.js";
import { authService } from "./auth.service.js";

export const memberService = {
  list: () => memberRepository.findAllWithCounts(),

  create: async (input) => {
    return authService.register(input);
  },

  update: async (id, input) => {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();

    if (!name || name.length < 2) {
      throw Object.assign(
        new Error("Name must contain at least 2 characters."),
        { statusCode: 400 }
      );
    }

    if (!email) {
      throw Object.assign(
        new Error("Email is required."),
        { statusCode: 400 }
      );
    }

    try {
      const member = await memberRepository.update(id, {
        name,
        email,
      });

      if (!member) {
        throw Object.assign(new Error("Member not found"), {
          statusCode: 404,
        });
      }

      return member;
    } catch (error) {
      if (error.code === "23505") {
        throw Object.assign(
          new Error("This email address is already registered."),
          { statusCode: 409 }
        );
      }

      throw error;
    }
  },

  delete: async (id, currentUserId) => {
    if (id === currentUserId) {
      throw Object.assign(
        new Error("You cannot delete your own account."),
        { statusCode: 400 }
      );
    }

    return memberRepository.delete(id);
  },
};