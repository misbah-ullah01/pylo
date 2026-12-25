/** Small programs to open in the Playground. Each one works as blocks and as Python. */
export const PLAYGROUND_EXAMPLES: { label: string; code: string }[] = [
  {
    label: "Draw a square",
    code: `import turtle

turtle.color("#0d7a70")
for i in range(4):
    turtle.forward(70)
    turtle.right(90)
print("Square ready!")
`,
  },
  {
    label: "Draw a star",
    code: `import turtle

turtle.color("#f59e0b")
for i in range(5):
    turtle.forward(90)
    turtle.right(144)
print("A star!")
`,
  },
  {
    label: "Draw a spinning pattern",
    code: `import turtle

turtle.color("#7c3aed")
for i in range(9):
    for j in range(4):
        turtle.forward(60)
        turtle.right(90)
    turtle.right(40)
`,
  },
  {
    label: "Say salam",
    code: `print("Salam!")
print("I am learning Python.")
`,
  },
  {
    label: "Ask a name",
    code: `name = input("What is your name? ")
print("Nice to meet you,", name)
`,
  },
  {
    label: "Guess the number",
    code: `guess = int(input("Guess from 1 to 10: "))
if guess == 7:
    print("You got it!")
else:
    print("Not this time.")
`,
  },
  {
    label: "Times table",
    code: `for n in range(1, 11):
    print(n, "times 5 is", n * 5)
`,
  },
];
