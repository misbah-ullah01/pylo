import type { Lecture, WorldIntro } from "../lectureTypes";
import { EARLY_LECTURES } from "./early";
import { FOUNDATION_LECTURES } from "./foundation";
import { CORE_LECTURES } from "./core";
import { BUILDING_LECTURES } from "./building";
import { ADVANCED_LECTURES } from "./advanced";

export const LECTURES: Record<string, Lecture> = {
  ...EARLY_LECTURES,
  ...FOUNDATION_LECTURES,
  ...CORE_LECTURES,
  ...BUILDING_LECTURES,
  ...ADVANCED_LECTURES,
};

/** Shown on the map: why each world sits where it does. */
export const WORLD_INTROS: Record<string, WorldIntro> = {
  w01: {
    whyHere: "Every program is a list of steps in order. You learn that first, with a robot and no typing, so nothing distracts from the idea.",
    afterwards: "You can plan a route, follow it step by step and repair it when it goes wrong.",
  },
  w02: {
    whyHere: "You have typed the same line again and again. Loops do that for you. They use the colon and four spaces you know from if.",
    afterwards: "You can find a pattern, repeat it and decide what stays outside the loop.",
  },
  w03: {
    whyHere: "You can store values and work with them, but your programs still do the same thing every time. To react, they have to ask questions.",
    afterwards: "You can compare two values and let the answer decide what happens.",
  },
  w04: {
    whyHere: "You know that a program is a list of steps. Now you write the steps yourself. print comes first, because it lets you see what your program does.",
    afterwards: "You can show text, numbers and sums in any layout, and read an error message calmly.",
  },
  w05: {
    whyHere: "print shows a value and forgets it. Variables remember. Here you store values, learn which types there are, do maths with them and ask the user for more.",
    afterwards: "You can build a calculator that works for anyone who uses it.",
  },
  w06: {
    whyHere: "Simple yes or no choices are clear now. Real programs have more than two cases, more than one rule, and users who type anything.",
    afterwards: "You can handle many cases, combine rules and test the edges.",
  },
  w07: {
    whyHere: "In the jungle you repeated steps. Now you use the counter itself. With variables and choices inside the loop, it can count, add up and draw.",
    afterwards: "You can total any set of numbers and choose between for and while.",
  },
  w08: {
    whyHere: "Loops can go through hundreds of values, but you had nowhere to keep them. Lists are that place.",
    afterwards: "You can collect, change and search a whole set of data.",
  },
  w09: {
    whyHere: "Your programs are now long enough to be confusing. Functions let you name a job and stop thinking about its insides.",
    afterwards: "You can split a big problem into small, tested parts.",
  },
  w10: {
    whyHere: "You own all the main tools. A game makes you choose between them yourself, and other people will try to break it.",
    afterwards: "You can plan, build and test a complete game.",
  },
  w11: {
    whyHere: "AI can write code, but only someone who can read and test it can use it safely. After World 10, that is you.",
    afterwards: "You can ask clearly, check carefully and explain every line you keep.",
  },
  w12: {
    whyHere: "Machines learn from data, so before you study them you need to know how data is stored, summarised and bent.",
    afterwards: "You can question a chart or a headline and check the numbers behind it.",
  },
  w13: {
    whyHere: "Everything meets here. You can code, you can handle data, and now you see how a machine makes rules from both.",
    afterwards: "You can explain how AI learns, where it goes wrong and how to use it safely.",
  },
};
