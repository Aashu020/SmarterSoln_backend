import { memberService } from "../services/member.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listMembers = asyncHandler(async (_req, res) => {
  const members = await memberService.list();

  res.status(200).json({
    data: members,
  });
});

export const createMember = asyncHandler(async (req, res) => {
  const member = await memberService.create(req.body);

  res.status(201).json({
    message: "Team member created successfully",
    data: member,
  });
});

export const updateMember = asyncHandler(async (req, res) => {
  const member = await memberService.update(
    req.params.id,
    req.body
  );

  res.status(200).json({
    message: "Team member updated successfully",
    data: member,
  });
});

export const deleteMember = asyncHandler(async (req, res) => {
  await memberService.delete(req.params.id, req.user.id);

  res.status(200).json({
    message: "Team member deleted successfully",
  });
});