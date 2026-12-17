// One step compares a single pair. Play uses the same operation on a timer.
const play = document.querySelector("#play");
const step = document.querySelector("#step");
const shuffle = document.querySelector("#shuffle");
const chart = document.querySelector(".visual ol");
const result = document.querySelector("#result");
const numbers = [6, 3, 8, 4, 7, 1, 9, 2, 5];
let index = 0;
let end = numbers.length - 1;
let timer;
const bars = numbers.map(() => chart.appendChild(document.createElement("li")));

function display(message) {
  bars.forEach((bar, position) => {
    bar.style.height = numbers[position] * 10 + "%";
    bar.textContent = numbers[position];
    bar.className = position > end || !end ? "sorted" :
      position === index || position === index + 1 ? "pair" : "";
  });
  result.textContent = message;
  play.disabled = step.disabled = end === 0;
}

function pause() {
  clearInterval(timer);
  timer = null;
  play.textContent = "Play";
}

function compare() {
  const left = numbers[index];
  const right = numbers[index + 1];
  if (left > right) {
    numbers[index] = right;
    numbers[index + 1] = left;
  }
  if (++index === end) {
    index = 0;
    end--;
  }
  if (end === 0) {
    pause();
    display("Sorted! Shuffle to try again.");
  } else {
    display(left > right ? `Swapped ${left} and ${right}.` : `${left} and ${right} were in order.`);
  }
}

play.addEventListener("click", () => {
  if (timer) return pause();
  play.textContent = "Pause";
  timer = setInterval(compare, 460);
  compare();
});

step.addEventListener("click", () => {
  pause();
  compare();
});

shuffle.addEventListener("click", () => {
  pause();
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  index = 0;
  end = numbers.length - 1;
  display("Compare the highlighted pair.");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
display("Compare the highlighted pair.");
document.querySelector(".controls").hidden = false;
document.querySelector(".visual").hidden = false;
