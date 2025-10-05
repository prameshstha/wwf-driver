export const isSuccessResponse = (response) => {
  return response.meta.requestStatus !== "rejected";
};

export const buildQueryParams = (filters) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== "" && val !== null && val !== undefined) {
      params.append(key, val);
    }
  });
  return params.toString();
};

export const findOptimalPackaging = (targetWeightGrams) => {
  const availableBoxSizes = [1000, 3000, 5000, 10000, 15000];

  if (targetWeightGrams <= 0) return null;

  // Sort boxes descending
  const sortedSizes = [...availableBoxSizes].sort((a, b) => b - a);

  // DP table initialization
  const dp = Array(targetWeightGrams + 1).fill(null);
  dp[0] = []; // Base case: 0 weight needs 0 boxes

  // Build solution table
  for (let weight = 1; weight <= targetWeightGrams; weight++) {
    for (const box of sortedSizes) {
      const remaining = weight - box;

      if (remaining >= 0 && dp[remaining] !== null) {
        const newCombo = [...dp[remaining], box];

        if (!dp[weight] || newCombo.length < dp[weight].length) {
          dp[weight] = newCombo;
        }
      }
    }
  }

  // Format result
  const combo = dp[targetWeightGrams];
  if (!combo) return null;

  const boxCounts = combo.reduce((counts, size) => {
    counts[size] = (counts[size] || 0) + 1;
    return counts;
  }, {});

  const boxes = {};
  Object.entries(boxCounts).forEach(([size, qty]) => {
    boxes[`box_${Math.round(size / 1000)}`] = qty;
  });

  return {
    boxes,
    total_boxes: combo.length,
  };

  // Output: { boxes: { box_5: 1, box_3: 1 }, total_boxes: 2 }
};
