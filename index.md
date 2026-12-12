<!-- NOTE: this file mirrors index.html's content. Update both together. -->

# Edson Araujo

I'm a PhD Student at [University of Tübingen](https://uni-tuebingen.de/), working with [Prof. Hilde Kuehne](https://hildekuehne.github.io/) and co-advised by [Dr. Jim Glass](https://www.csail.mit.edu/person/jim-glass) (MIT CSAIL). Our work is part of the [MIT-IBM Watson AI Sight and Sound Project](https://sightandsound.csail.mit.edu/), where I focus on audio-visual reasoning, multimodal large language models, and test-time adaptation.

I'm currently a Research Scientist Intern at [Meta](https://about.meta.com/) on the RL Audio team.

I did my Master's in Computer Science at [UFMG](https://ufmg.br/) under the supervision of [Prof. Erickson Nascimento](https://homepages.dcc.ufmg.br/~erickson/), period in which I was able to collaborate in different research topics such as video summarization and image descriptors.

[CV](https://edsonroteia.github.io/data/Edson_CV.pdf) | [Scholar](https://scholar.google.com/citations?hl=en&user=tHOHQ7IAAAAJ) | [LinkedIn](https://www.linkedin.com/in/edsonroteia/) | [Twitter](https://twitter.com/edsonroteia) | [Bluesky](https://bsky.app/profile/edsonroteia.bsky.social) | [GitHub](https://github.com/edsonroteia/)

## News

- **09.2026** Our paper [DeCoDe](https://link.springer.com/chapter/10.1007/978-3-032-37255-0_9) on few-shot image classification appeared at ECCV 2026.
- **06.2026** Started as a Research Scientist Intern at [Meta](https://about.meta.com/) on the RL Audio team.
- **05.2026** Accepted to the [CVPR 2026 Doctoral Consortium](https://cvpr.thecvf.com/Conferences/2026/CallForDoctoralConsortium)!
- **04.2026** Recognized as a *'Top 200'* reviewer at [ICLR 2026](https://iclr.cc/).
- **12.2025** We are organizing the fifth edition of the ["What is Next in Multimodal Foundation Models?"](https://mmfm-workshop.github.io/) Workshop (CVPR 2026)
- **08.2025** Omni-R1 was accepted to [ASRU 2025](https://2025.ieeeasru.org/)! *(shortlisted for Best Student Paper!)*
- **05.2025** Omni-R1, our latest work from the MIT-IBM Watson AI Sight and Sound Project, is out [on ArXiv](https://arxiv.org/abs/2505.09439)!
- **05.2025** CAV-MAE Sync is also going to be presented at the [LatinX](https://www.latinxinai.org/cvpr-2025), [MMFM](https://sites.google.com/view/mmfm3rdworkshop/organizers?authuser=0) and [Sight and Sound](https://sightsound.org/) Workshops at CVPR 2025!
- **02.2025** CAV-MAE Sync was accepted to CVPR 2025 as a poster presentation. Paper is [on ArXiv](https://arxiv.org/abs/2505.01237).
- **10.2023** I joined my PhD Program under the supervision of [Prof. Hilde Kuehne](https://hildekuehne.github.io/) to work on multimodal learning.
- **05.2023** I defended my Master Thesis on "An Audiovisual Approach for Video Summarization Using Psychoacoustic Features"

## Research

I’m excited about multimodal learning, especially how vision, sound, and language interact. I study how those connections can guide self-supervised learning and help models understand and reason about what’s happening in a scene.

In [audio-visual representation learning](https://edsonroteia.github.io/cav-mae-sync/), I build self-supervised encoders that align sound and vision at a fine temporal scale. I extend this to [audio-visual reasoning with multimodal large language models](https://edsonroteia.github.io/AVRT/), so that a model can combine evidence from both modalities to answer questions. With [DeCoDe](https://link.springer.com/chapter/10.1007/978-3-032-37255-0_9), we study how multimodal models learn to classify images from just a few examples. I also work on [test-time adaptation for video reasoning](https://edsonroteia.github.io/tta-vid/), adapting models to new videos without labels.

### Research trajectory

- **B.Sc., UFMG, Brazil**: semantic fast-forward (WACV & CVPR 2020, TPAMI 2023); auditory annoyance and driving (UC Berkeley, IROS 2019)
- **M.Sc., UFMG, Brazil**: audio-visual summarization (MSc thesis, 2023)
- **PhD, University of Tübingen**: audio-visual representations (CAV-MAE Sync, CVPR 2025); audio-visual reasoning with LLMs (Omni-R1, ASRU 2025; AVRT, arXiv 2026); video reasoning at test time (TTA-Vid, arXiv 2026)
- **Research Intern, Meta**: RL Audio team, 2026

## Service

- Organizer, ["What is Next in Multimodal Foundation Models?"](https://mmfm-workshop.github.io/) Workshop at CVPR 2026 (fifth edition).
- Reviewer for CVPR, ICLR (recognized as a *'Top 200'* reviewer at ICLR 2026), and related venues.

## Selected Publications

### Decompose, Compare, and Decide: Multimodal LLMs are Implicit Few-Shot Learners
Yunhan Wang, Eshika Khandelwal, **Edson Araujo**, Walid Bousselham, Nina Shvetsova, Hilde Kuehne
*ECCV 2026, pp. 157–174*
[Springer](https://link.springer.com/chapter/10.1007/978-3-032-37255-0_9) | [Project](https://yunhanwang1105.github.io/publications/DeCoDe/) | [arXiv](https://arxiv.org/abs/2607.00125) | [Code](https://github.com/yunhanwang1105/DeCoDe) | [BibTeX](data/decode.bib)
DeCoDe asks a multimodal language model whether each example belongs to the same class as the query. The class with the highest average “Yes” logit wins. The model needs no additional training.

### AVRT: Audio-Visual Reasoning Transfer through Single-Modality Teachers
**Edson Araujo**, Saurabhchand Bhati, M. Jehanzeb Mirza, Brian Kingsbury, Samuel Thomas, Rogerio Feris, James R. Glass, Hilde Kuehne
*arXiv preprint, 2026*
[Project](https://edsonroteia.github.io/AVRT/) | [arXiv](https://arxiv.org/abs/2604.16617) | [BibTeX](data/avrt.bib)
Composes multimodal reasoning traces from single-modality teachers via LLM merging. Achieves +7.8 avg. improvement on audio-visual benchmarks and +6.3 on audio benchmarks.

### TTA-Vid: Generalized Test-Time Adaptation for Video Reasoning
Soumya Shamarao Jahagirdar\*, **Edson Araujo**\*, Anna Kukleva, M. Jehanzeb Mirza, Saurabhchand Bhati, Samuel Thomas, Brian Kingsbury, Rogerio Feris, James R. Glass, Hilde Kuehne
*arXiv preprint, 2026*
[Project](https://edsonroteia.github.io/tta-vid/) | [arXiv](https://arxiv.org/abs/2604.00696) | [BibTeX](data/ttavid.bib)
Adapts video-language models at test time using step-by-step frame reasoning and multi-armed bandit frame selection. No labels required.

### Omni-R1: Do You Really Need Audio to Fine-Tune Your Audio LLM?
Andrew Rouditchenko, Saurabhchand Bhati, **Edson Araujo**, Samuel Thomas, Hilde Kuehne, Rogerio Feris, James Glass
*ASRU 2025*
[arXiv](https://arxiv.org/abs/2505.09439) | [BibTeX](data/omnir1.bib)
Fine-tunes Qwen2.5-Omni using GRPO, achieving SOTA on MMAU. Surprisingly, text-only fine-tuning also improves audio performance.

### CAV-MAE Sync: Improving Contrastive Audio-Visual Mask Autoencoders via Fine-Grained Alignment
**Edson Araujo**, Andrew Rouditchenko, Yuan Gong, Saurabhchand Bhati, Samuel Thomas, Brian Kingsbury, Leonid Karlinsky, Rogerio Feris, James R. Glass, Hilde Kuehne
*CVPR 2025*
[Project](https://edsonroteia.github.io/cav-mae-sync/) | [Code](https://github.com/edsonroteia/cav-mae-sync) | [arXiv](https://arxiv.org/abs/2505.01237) | [BibTeX](data/cavmaesync.bib)
Fine-grained audio-visual alignment using temporal sequences instead of global representations. Outperforms complex architectures on retrieval, classification, and localization.

### Text-Driven Video Acceleration: A Weakly-Supervised Reinforcement Learning Method
Washington Ramos, Michel Silva, **Edson Araujo**, Victor Moura, Keller Oliveira, Leandro Soriano Marcolino
*TPAMI 2023*
[Project](https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/tpami2023) | [Code](https://github.com/verlab/TextDrivenVideoAcceleration_TPAMI_2022) | [arXiv](https://arxiv.org/abs/2203.15778) | [BibTeX](data/tpami2023.bib)
Weakly-supervised RL method for text-driven video acceleration using VDAN+ architecture.

### Straight to the Point: Fast-Forwarding Videos via Reinforcement Learning Using Textual Data
Washington Ramos, Michel Silva, **Edson Araujo**, Leandro Soriano Marcolino, Erickson Nascimento
*CVPR 2020*
[Project](https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/cvpr2020) | [Code](https://github.com/verlab/StraightToThePoint_CVPR_2020) | [arXiv](https://arxiv.org/abs/2003.14229) | [BibTeX](data/cvpr2020.bib)
RL-based video acceleration using textual guidance and the VDAN architecture. SOTA on F1 and segment coverage.

### Personalizing Fast-Forward Videos Based on Visual and Textual Features from Social Network
Washington Ramos, Michel Silva, **Edson Araujo**, Alan Neves, Erickson Nascimento
*WACV 2020*
[Project](https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/) | [arXiv](https://arxiv.org/abs/1912.12655) | [BibTeX](data/wacv2020.bib)
Personalized FPV fast-forwarding using social network data to infer user interests.

### On Modeling the Effects of Auditory Annoyance on Driving Style and Passenger Comfort
**Edson Araujo**, Michal Gregor, Isabella Huang, Erickson R. Nascimento, Ruzena Bajcsy
*IROS 2019*
[Paper](https://ieeexplore.ieee.org/document/8967520) | [BibTeX](data/iros2019.bib)
Detects driver annoyance from inertial measurements with 77% accuracy. Studies acoustic impact on driving style.

For a full publication list, see my [Google Scholar](https://scholar.google.com/citations?hl=en&user=tHOHQ7IAAAAJ).

---

*Updated in December 2026*
