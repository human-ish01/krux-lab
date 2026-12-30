# Who teaches what

Each idea has one home. Other pages may use it in one line and link to its home with `[[id|words]]`.
The ids below exist: link to them. Add more sections as the chapter needs; keep these ids.

**0 The maths, from nothing** (book only, no `after`; a place to go back to)
`c0-how` how to use this part · `c0-letters` letters for numbers, subscripts, hats, primes · `c0-function` functions, f(x), graphs, a function inside a function ·
`c0-line` lines, slope, mx+b · `c0-sum` Σ, averages, Π · `c0-power` powers, e, exponentials · `c0-log` logs from "how many times do I multiply" · `c0-vector` vectors, length, adding ·
`c0-dot` dot product, angle, cosine · `c0-matrix` matrices, multiplying, shapes, transpose · `c0-derivative` what differentiating means, from speed; the limit done with numbers; derivative of x², of any power ·
`c0-rules` the few rules (sum, product, chain, e^x, ln x) each one shown, not only stated · `c0-partial` partial derivatives, gradient, ∇ · `c0-integral` adding up slices, area ·
`c0-chance` probability, random variables, "given", independent · `c0-expect` expected value, variance, E[·] · `c0-normal` the bell curve, its formula piece by piece, N(μ,σ²) ·
`c0-sets` ∈, ℝ^n, argmax, ∥·∥, ≈, ∝, O(·): the small print of papers · `c0-alphabet` Greek letters and how to say them.

**1 The Perceptron** `c1-machine` · `c1-dot` weighted sum as dot product · `c1-rule` the learning rule in symbols · `c1-boundary` decision line, geometry · `c1-converge` why it must stop (proof idea in `:::deep`) ·
`c1-xor` · `c1-bits` from switches to numbers · `c1-lms` error, squared error, LMS, Widrow and Hoff · `c1-sigmoid` soft switch · `c1-layers` stacking, counting parameters · `c1-recap`

**2 Gradient Descent** `c2-tokens` tokens and next-word betting · `c2-loss` why not count mistakes; probability to loss, −ln p, cross-entropy · `c2-landscape` · `c2-slope` derivative as "which way is down" · `c2-gradient` many knobs, ∇L ·
`c2-step` θ ← θ − α∇L, learning rate · `c2-minima` local minima, saddles, why high dimensions help, the slice trick and the wormhole · `c2-sgd` batches, epochs, SGD, momentum, Adam in full · `c2-overfit` train, validation, test, overfitting · `c2-recap`

**3 Backpropagation** `c3-cost` why one knob at a time fails · `c3-chain` chain rule · `c3-softmax` logits, softmax, temperature · `c3-blame` derivative of softmax + cross-entropy = p − y, every step · `c3-small` full pass on a tiny network by hand · `c3-layers` δ, going back through layers, matrix form ·
`c3-graph` computational graphs, autograd written from scratch · `c3-vanish` vanishing and exploding gradients, initialisation, residual connections, layer norm · `c3-memory` training versus inference, what must be kept · `c3-history` · `c3-recap`

**4 Deep Learning** `c4-flat` why stacked linear layers are one layer · `c4-relu` ReLU and its derivative, GELU, SwiGLU · `c4-fold` · `c4-universal` universal approximation: what it says and does not · `c4-count` counting regions, wide vs deep · `c4-shapes` an MLP in full matrix notation, with batches · `c4-dead` · `c4-train` a full training loop in PyTorch, line by line · `c4-recap`

**5 AlexNet** `c5-pixels` images as numbers · `c5-conv` convolution, stride, padding, output size · `c5-weights` weight sharing, counting · `c5-pool` · `c5-alexnet` whole architecture with shapes · `c5-see` what filters learn, feature visualisation · `c5-embed` embedding spaces, nearest neighbours · `c5-why2012` data, GPUs, dropout, augmentation ·
`c5-after` VGG, ResNet, vision transformers · `c5-recap`

**6 Scaling Laws** `c6-score` · `c6-entropy` entropy, cross-entropy, KL, perplexity · `c6-loglog` power laws, log-log paper · `c6-kaplan` the 2020 results and L(N), L(D), L(C) · `c6-compute` FLOPs, 6ND, petaflop-days · `c6-chinchilla` · `c6-why` manifold and nearest neighbour theory, resolution and variance limited · `c6-emerge` emergent skills, limits, data running out, test-time compute · `c6-recap`

**7 Mechanistic Interpretability** `c7-question` · `c7-stream` the residual stream, a full forward pass of a transformer seen from above · `c7-lens` logit lens · `c7-poly` polysemantic neurons · `c7-super` superposition, almost-perpendicular directions in high dimensions · `c7-sae` sparse autoencoder, its loss term by term · `c7-steer` · `c7-circuits` circuits, attribution, transcoders · `c7-dark` limits and debate · `c7-recap`

**8 Attention** `c8-problem` before attention: RNN, LSTM, the bottleneck · `c8-qkv` · `c8-score` dot products, why divide by √d (variance shown) · `c8-softmax` weights and mixing · `c8-matrix` the whole formula with shapes and numbers, Attention(Q,K,V) · `c8-mask` causal mask · `c8-heads` multi-head · `c8-position` sinusoids, RoPE · `c8-block` the full transformer block, built in PyTorch · `c8-cost` n², KV cache · `c8-mla` MQA, GQA, MLA with the algebra ·
`c8-gpt` a whole GPT in one page of code · `c8-recap`

**9 Diffusion** `c9-static` · `c9-clip` CLIP, cosine, contrastive loss · `c9-forward` adding noise, √ᾱ, one jump · `c9-objective` predicting ε, why · `c9-map` images as points, random walks, vector field · `c9-score` score function · `c9-time` conditioning on t, schedules · `c9-sample` DDPM sampling line by line, why put noise back · `c9-ddim` SDE, ODE, DDIM · `c9-flow` flow matching · `c9-guide` conditioning, classifier-free guidance, negative prompts · `c9-latent` latent diffusion, U-Net, DiT, video · `c9-recap`

**10 Read any paper** (book only) `c10-map` every architecture on one page: perceptron, MLP, CNN, RNN/LSTM, encoder-decoder, BERT, GPT, ViT, mixture of experts, state-space models, autoencoder/VAE, GAN, diffusion: what goes in, what comes out, what is shared · `c10-pattern` the patterns that repeat · `c10-llm` how a modern LLM is made end to end: data, tokenizer (BPE), pre-training, fine-tuning, RLHF/DPO, reasoning RL, inference ·
`c10-moe` mixture of experts · `c10-quant` numbers with fewer bits, distillation, LoRA · `c10-how` how to read a paper: three passes, what to skip · `c10-attention` reading "Attention Is All You Need" together · `c10-chinchilla` reading Chinchilla together · `c10-ddpm` reading DDPM together · `c10-tables` tables, ablations, baselines, error bars, how papers mislead · `c10-list` what to read next, in order · `c10-symbols` every symbol in this book, where it lives · `c10-words` every term in one line

## Pages added while writing

- `c0-moves` A matrix moves arrows
- `c0-powers` The derivative of any power
- `c0-rules-e` Two easy slopes: e and ln
- `c0-grow` How bad does it get? The big O
- `c1-why` Nobody can write the rule
- `c1-nudge` What a correction does to everything else
- `c1-test` Did it learn, or did it remember?
- `c1-mark1` Four hundred eyes and a room full of motors
- `c1-cats` Cats, dogs and a famous book
- `c1-three` Three boards can do what one can't
- `c1-error` How wrong is wrong?
- `c1-fog` Feeling for the bottom in the fog
- `c1-twins` Two teachers, one machine
- `c1-overlap` When no line fits
- `c1-self` Nobody told A what to do
- `c1-practice` Pencil and paper
- `c1-build` Build the board
- `c2-wall` Somebody has to set the knobs
- `c2-cross` One number for a whole text
- `c2-knobs` Turn one knob, and every other knob moves
- `c2-partial` The slopes, without the nudging
- `c2-rate` The number everybody argues about
- `c2-learn` Teach a machine to talk, by nudging
- `c2-slice` How to photograph a billion directions
- `c2-wormhole` The hole that wasn't there
- `c2-doors` A billion doors
- `c2-noise` How big a spoonful?
- `c2-momentum` A ball with some weight
- `c2-adam` Adam: every knob gets its own step
- `c2-loop` The five lines everybody writes
- `c3-one` One neuron learns a taxi price
- `c3-lines` Three lines, and the highest one wins
- `c3-six` From the blame to every knob
- `c3-matrix` The same walk, written with matrices
- `c3-batch` Two people at the machine
- `c3-engine` A program that finds every slope by itself
- `c3-init` How loud should the start be?
- `c3-norm` Set the volume again at every layer
- `c3-residual` A road straight through
- `c3-map` A town and a map of language
- `c4-wall` One straight cut
- `c4-tent` Three folds make a tent
- `c4-pass` Follow one spot all the way through
- `c4-exists` What the proof doesn't say
- `c4-double` Fold it, then fold it again
- `c4-depth` Folded like a napkin
- `c4-formula` The formula people quote
- `c4-town` Count them in the real town
- `c4-learn` Teach a network an island
- `c4-rows` Where GPT-3 keeps its knobs
- `c4-tall` Wide or tall?
- `c4-smooth` Rounding off the corner
- `c4-gate` One sheet turns down another
- `c4-program` The whole program
- `c4-run` Press Run, and what to do when it fails
- `c5-wall` A machine that has to see
- `c5-hand` When people wrote the rules
- `c5-size` How big is the answer?
- `c5-channels` Kernels have depth
- `c5-learn` How a slide learns
- `c5-data` Fourteen million photos, and how to make more
- `c5-dropout` Switch off half of it
- `c5-score` Five guesses each
- `c5-recipe` Reading the AlexNet paper
- `c5-dream` Draw what it dreams of
- `c5-directions` A walk that means something
- `c5-atlas` A flat map of a deep place
- `c5-vit` What if nothing slides?
- `c5-build` Build it: a small eye that learns
- `c5-real` The real one, in twenty lines
- `c5-gpt` From the cat to the chat
- `c6-wall` Nobody could tell you what you were buying
- `c6-kl` The price of being wrong about the odds
- `c6-perplexity` As unsure as between five words
- `c6-bill` Cards, days and dollars
- `c6-frontier` The edge, up close
- `c6-table` How a forgotten table fooled a field
- `c6-formula` The formula, taken apart by hand
- `c6-floor` When the line bends
- `c6-manifold` The space where every picture lives
- `c6-dims` Does the theory survive a test?
- `c6-other` Is there another reason for the line?
- `c6-now` What runs out first?
- `c6-plots` Read a scaling plot like a sceptic
- `c7-dice` Why does it roll dice?
- `c7-hold` What does this lamp do?
- `c7-fog` How many can you read at the same time?
- `c7-star` What happens when two ideas bump?
- `c7-train` Will it find the truth, or make something up?
- `c7-onestep` What happens in one step of learning?
- `c7-few` How do you say "few" to a machine?
- `c7-marks` How good is a copy?
- `c7-name` Who gives the ideas their names?
- `c7-debate` Is any of this working?
- `c7-graph` How do you draw a map of one answer?
- `c7-lab` Can I open one myself?
- `c8-wall` One card is not enough
- `c8-lstm` A page with an eraser
- `c8-lookback` The page is too small, so look back
- `c8-root` Why it gets too loud
- `c8-learn` Who teaches it where to look?
- `c8-rope` Turn the questions
- `c8-turn` Many arrows, many speeds
- `c8-code` The line that stops everybody
- `c8-class` The block, typed in
- `c8-cache` Never work it out twice
- `c8-memory` Notes that fill a building
- `c8-share` Share the notes
- `c8-absorb` Move the brackets
- `c8-decouple` One note for meaning, one for place
- `c8-limits` What attention can't do
- `c8-train` Train it, then cut the cords
- `c9-average` The grey ghost
- `c9-jump` A thousand steps in one jump
- `c9-home` Which way is home?
- `c9-schedule` How fast should the noise come?
- `c9-build` Build the whole thing
- `c9-dice` Why throw dirt back in?
- `c9-books` Do the books balance?
- `c9-bound` Where the loss comes from
- `c9-steps` The ceiling falls apart
- `c9-sde` Rules for tiny moments
- `c9-half` Half the arrow, no dice
- `c9-hat` Man with hat, minus man
- `c9-words` How your words get in
- `c9-copy` The perfect painter is a copy machine
- `c9-painter` What the painter looks like
- `c9-video` Films: one more direction
- `c9-order` In order, or all at once
- `c10-bert` Fill in the blank: BERT and its family
- `c10-ssm` A cup that leaks: state-space models
- `c10-vae` Squeeze it, then dream: autoencoders and VAEs
- `c10-vae-2` A floor under something you can't measure
- `c10-gan` Two machines that fight: GANs
- `c10-bpe` Cutting words into pieces
- `c10-rlhf` Two answers, one choice
- `c10-dpo` Throw the judge away: DPO
- `c10-reason` Practise until it works
- `c10-infer` You press Enter
- `c10-float` A ruler that changes its marks
- `c10-distill` Learning from a teacher
- `c10-lora` A small note on a big book: LoRA
- `c10-attention-2` The half that people skip
- `c10-attention-3` What the tables admit
- `c10-chinchilla-2` The formula and the bet
- `c10-chinchilla-3` The mistake in the famous paper
- `c10-ddpm-2` From the long formula to the short one
- `c10-ddpm-2b` Two bell curves, a swap, and one thing crossed out
- `c10-ddpm-3` Dice, dust and a table
- `c10-mislead` How papers fool you, and themselves
