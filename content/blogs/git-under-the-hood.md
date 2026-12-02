---
title: Inside the .git folder
date: 2026-09-19
description: The basics of .git folder and how does the high level commands work under the hood.
tags: [git]
---

I recently conducted a git workshop at my college.
Prepping for it pulled me into the rabbit hole of how git really works, here is the fun stuff I found.

# What is Git?
Git is just an optimized file system that has a key-value data stored. The keys are some "hashes" and values are the "content". 
Thats all, git is that at the low level.

Before we go into how things work, let me explain a few terms.
## 1. Blobs
{Blobs|Binary Large Objects} store the raw content of a file, it does not directly store the value in plain text, rather it uses [zlib](https://en.wikipedia.org/wiki/Zlib) to compress the content. 
Every time you stage something <b>new</b> a new blob will be generated. 
The blobs are named after the SHA-1 hash (40-characters long) generated from its file's {size|Size of the original file, not the compressed} and its contents.

:::faq But what if another file's size and content are the same?
In that case, a new blob won't be generated, this is done for memory optimization. If you have 10 files with same content in your project, git will only create <b>one</b> blob for it.
:::

## 2. Trees
When you commit something using `git commit -m <msg>`, two new objects are created: Tree Object & Commit Object.
The Tree Object is what represents a directory, it points to the Blob using its hash, so it knows which file's content lives where.
<diagram>

:::faq Now, why do we need trees? Why can't we just reference the Blob using commit object?
Because a commit almost always involves more than one file, and it needs a way to represent the entire directory structure, not just a single file's content.
If a commit pointed directly to blobs, it would need to store a flat list of every single blob hash for every file in the project, which does not scale and does not represent folders at all.
Trees solve this by mirroring the file system: a tree can point to blobs (files) as well as other trees (subdirectories).
:::

## 3. Commit Objects
When you commit something using `git commit -m <msg>`, a Commit Object gets created, and this Commit Object points to the hash of the Tree, so it knows exactly what content it represents.
Along with that hash, it also stores stuff like the commit message, the author, the timestamp, and the hash of the parent commit, this is what lets git build that whole commit history chain you see in `git log`.

This is the structure:
<img src="/git/tree.svg" alt="Image of the structure of git" style="height: 400px; width: auto;" />

Now that I have explained the theory, lets look at this in action - it's ofc more fun that way.

# Staging
I will use this command to look at the directory structure of the .git folder

`watch -n 1 --color "tree -a -C .git"`

When you run `git init` a `.git` folder is created with this structure:
:::tree
.git/
  config
  description
  HEAD
  hooks/+
    applypatch-msg.sample
    commit-msg.sample
    fsmonitor-watchman.sample
    post-update.sample
    pre-applypatch.sample
    pre-commit.sample
    pre-merge-commit.sample
    prepare-commit-msg.sample
    pre-push.sample
    pre-rebase.sample
    pre-receive.sample
    push-to-checkout.sample
    sendemail-validate.sample
    update.sample
  info/
    exclude
  objects/
    info/
    pack/
  refs/
    heads/
    tags/
:::

<br>

I will create a file: `touch hello.py`

I will stage the file to git.

To stage a file we use: `git add hello.py`
<br>


Look what happens to our tree once the file is staged:

:::tree
.git/
  COMMIT_EDITMSG
  config
  description
  HEAD
  hooks/-
    applypatch-msg.sample
    commit-msg.sample
    fsmonitor-watchman.sample
    post-update.sample
    pre-applypatch.sample
    pre-commit.sample
    pre-merge-commit.sample
    prepare-commit-msg.sample
    pre-push.sample
    pre-rebase.sample
    pre-receive.sample
    push-to-checkout.sample
    sendemail-validate.sample
    update.sample
  !!index!!
  info/
    exclude
  objects/
    !!e6!!/
      !!9de29bb2d1d6434b8b29ae775ad8c2e48c5391!!
    info/
    pack/
  refs/
    heads/
    tags/
:::
<br>

Earlier when I talked about blobs, the highlighted portion is what that is. When you stage a file, a blob is created if the file is unique. The blob is added to `/objects` directory.

The long number that you see is the SHA-1 hash of the change that I discussed earlier.
The entire hash is `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391`
:::faq But why is the hash split into a folder (e6) and a file (9de29...)?
Git splits the first 2 characters of the hash into a directory name and uses the remaining 38 characters as the filename. This is done to avoid having thousands of files sitting in a single directory, which would be slow when you want to get a blob.
:::

Also notice the `index` file that appeared, thats the staging area. When you run `git add`, git updates this file to keep track of whats staged and ready to be committed.

# Committing

Now lets commit this: `git commit -m "first commit"`

:::tree
.git/
  config
  description
  HEAD
  hooks/-
    applypatch-msg.sample
    commit-msg.sample
    fsmonitor-watchman.sample
    post-update.sample
    pre-applypatch.sample
    pre-commit.sample
    pre-merge-commit.sample
    prepare-commit-msg.sample
    pre-push.sample
    pre-rebase.sample
    pre-receive.sample
    push-to-checkout.sample
    sendemail-validate.sample
    update.sample
  index
  info/
    exclude
  logs/
    HEAD
    refs/
      heads/
        main
  objects/
    !!8e!!/
      !!e9ba6a90927dedfb216824ca7c0dc33566bd86!!
    !!b6!!/
      !!e45ffe5d01efc17c93d7b89e682a06cc146fb0!!
    e6/
      9de29bb2d1d6434b8b29ae775ad8c2e48c5391
    info/
    pack/
  refs/
    heads/
      main
    tags/
:::

<b>Two new objects appeared!</b>

 Remember what I said about `git commit` creating two new objects? A Tree Object and a Commit Object, thats exactly whats happening here.

You can check the type of any git object using `git cat-file -t <hash>`, and you can see its content using `git cat-file -p <hash>`.

If you run `git cat-file -t` `{8ee9|you just need to mention the starting part of the hash that can uniquely identify it}` you will see it says `tree`, and if you run `git cat-file -t b6e4` it will say `commit`.

<br>
Lets look at whats inside the commit object:
`git cat-file -p b6e4`

```
tree 8ee9ba6a90927dedfb216824ca7c0dc33566bd86
author Pranjal Kumar <kpranjal219@gmail.com> 1790165201 +0530
committer Pranjal Kumar <kpranjal219@gmail.com> 1790165201 +0530

first commit
```
<br>
See that? The commit object is pointing to the tree's hash. It also has the author, committer and the commit message we wrote.

And if you look at the tree object using `git cat-file -p 8ee9`, you will see it pointing to the blob:
```
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	hello.py
```
<br>

There it is, the full chain:

 **Commit -> Tree -> Blob**. The commit knows the tree, the tree knows the blob, and the blob has the actual file content.


# The 2nd commit

So far we made one commit and saw three objects get created: a blob, a tree and a commit. Now lets make a second commit and see what git actually reuses.

First I will create another empty file: `touch world.py`, stage it and commit it: `git add world.py` and `git commit -m "second commit"`.

Here is what `/objects` looks like now:

:::tree
objects/
  !!88!!/
    !!42fd683b58ee537b9dffc823ebed2f281293e2!!
  !!78!!/
    !!2b6c6a9b51e34c81e4f67b2207a4b2b28cce69!!
  8e/
    e9ba6a90927dedfb216824ca7c0dc33566bd86
  b6/
    e45ffe5d01efc17c93d7b89e682a06cc146fb0
  e6/
    9de29bb2d1d6434b8b29ae775ad8c2e48c5391
  info/
  pack/
:::

<br>

Only two new objects showed up, not three. A new tree (`782b`) and a new commit (`8842`), but <b>no new blob</b>.

Why? Because `world.py` is empty, and we already have a blob for empty content from `hello.py`, that `e69de29...` one. Remember what I said earlier, git only makes a blob when the content is unique. Both files have the exact same content (nothing), so they both point to the same blob.

You can see this if you look at the new tree with `git cat-file -p 782b`:
```
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	hello.py
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	world.py
```
<br>

Two files, same blob hash. Thats the memory optimization in action.

## Now lets edit the file

Lets put some actual content in `world.py`:

`echo 'print("hello world")' > world.py`

Then stage and commit it again: `git add world.py` and `git commit -m "edit world.py"`.

Look at `/objects` now:

:::tree
objects/
  !!76!!/
    !!96577206a5b8d3aba4737cf0708fb523775252!!
  !!ca!!/
    !!b1f46d31ab5e73f6a5fac72ca6362f7e607c51!!
  !!8c!!/
    !!de7829c178ede96040e03f17c416d15bdacd01!!
  88/
    42fd683b58ee537b9dffc823ebed2f281293e2
  78/
    2b6c6a9b51e34c81e4f67b2207a4b2b28cce69
  8e/
    e9ba6a90927dedfb216824ca7c0dc33566bd86
  b6/
    e45ffe5d01efc17c93d7b89e682a06cc146fb0
  e6/
    9de29bb2d1d6434b8b29ae775ad8c2e48c5391
  info/
  pack/
:::

<br>

This time <b>three</b> new objects appeared, a new blob (`8cde`), a new tree (`cab1`) and a new commit (`7696`).

The blob is new because the content of `world.py` changed, its not empty anymore, so git has to store this new unique content. You can confirm the blob hash matches the file with `git hash-object world.py`, it gives you `8cde7829...`.

And the new tree now points to this new blob for `world.py`, while `hello.py` still points to the old empty blob:
```
100644 blob e69de29bb2d1d6434b8b29ae775ad8c2e48c5391	hello.py
100644 blob 8cde7829c178ede96040e03f17c416d15bdacd01	world.py
```
<br>

Here is the whole thing in one picture:

<img src="/git/second-commit.svg" alt="blob reuse diagram" style="width: 100%; max-width: 640px; height: auto; border-radius: 0;" />

<br>

So to sum it up, a blob is only created when the content is new. A tree and a commit get created on every commit, because the directory snapshot and the commit history always change.

# Reverting a commit

Say that edit was a mistake and I want `world.py` back to empty, like it was in the second commit. I will use `git revert`:

`git revert HEAD`

Remember a commit is nothing fancy, its just a snapshot of the directory (a tree) plus a parent and a message. So to undo the edit, git just builds the directory the way it was <b>before</b> that commit and saves it as a new commit on top. Thats all revert is.

And since the directory before the edit (both files empty) is the exact same state as the second commit, git doesnt build anything new, it just reuses the tree and blob it already has, and only writes the new commit.

Watch what objects get created after the revert:

:::tree
objects/
  !!aa!!/
    !!de245efcf234f2f87b929b9aa144a76321b283!!
  76/
    96577206a5b8d3aba4737cf0708fb523775252
  ca/
    b1f46d31ab5e73f6a5fac72ca6362f7e607c51
  8c/
    de7829c178ede96040e03f17c416d15bdacd01
  88/
    42fd683b58ee537b9dffc823ebed2f281293e2
  78/
    2b6c6a9b51e34c81e4f67b2207a4b2b28cce69
  8e/
    e9ba6a90927dedfb216824ca7c0dc33566bd86
  b6/
    e45ffe5d01efc17c93d7b89e682a06cc146fb0
  e6/
    9de29bb2d1d6434b8b29ae775ad8c2e48c5391
:::

<br>

Just <b>one</b> new object, the commit `aade245`. No new tree, no new blob, because the empty `world.py` already has its blob (`e69de29`) and that empty-directory tree already exists too.

You can see it if you open the revert commit:

`git cat-file -p aade245`
```
tree 782b6c6a9b51e34c81e4f67b2207a4b2b28cce69
parent 7696577206a5b8d3aba4737cf0708fb523775252
author Pranjal Kumar <kpranjal219@gmail.com> ...
committer Pranjal Kumar <kpranjal219@gmail.com> ...

Revert "edit world.py"
```
<br>

That `tree 782b...` is the second commit's tree, pointed at again. The `parent` is still the `edit world.py` commit, so nothing got deleted, the edit is right there in history. Git just made a new commit that points back at content it already had.

:::graph
canvas 620 372
commit sec 105 90 130 second|8842
commit edt 310 90 130 edit|7696
commitnew rev 515 90 130 revert|aade2 (new)
tree t1 105 220 126 tree 782b
tree t2 310 220 126 tree cab1
blob b1 105 330 142 blob e69de29
blobnew b2 310 330 142 blob 8cde7829
edt -> sec
rev -> edt
sec -> t1
edt -> t2
t1 -> b1
t2 -> b2
rev => t1 | reuses
:::

<br>

Thats the whole trick.

# Branching

Branches feel like a big deal, like git is copying your whole project into a separate workspace. But under the hood a branch is the simplest thing in this entire blog, its just a tiny file with a commit hash in it.

Lets look. There is a folder `.git/refs/heads/`, and right now it has one file, `main`:

`cat .git/refs/heads/main`
```
aade245efcf234f2f87b929b9aa144a76321b283
```
<br>

Thats the whole branch. ONE file and ONE line, the hash of the commit the branch is pointing at. Thats why `main` always means "the latest commit on main", the file just holds that commit's hash.

And how does git know which branch you are currently on? Theres a file called `.git/HEAD`:

`cat .git/HEAD`
```
ref: refs/heads/main
```
<br>

So `HEAD` is just a pointer to a branch, and a branch is a pointer to a commit.

## Making a branch

Now watch what happens when I make a new branch: `git branch feature`

`cat .git/refs/heads/feature`
```
aade245efcf234f2f87b929b9aa144a76321b283
```
<br>

Thats it. Git just created one new file `feature` with the current commit's hash in it. <b>No new objects got created at all</b>, the object count stayed exactly the same. Both branches are just pointing at the same commit right now.

:::graph
canvas 620 260
head H 530 48 80 HEAD
branch main 400 105 90 main
branch feat 530 105 90 feature
commit sec 130 210 110 second|8842
commit edt 300 210 110 edit|7696
commit rev 475 210 120 revert|aade2
label d 44 210 20 ...
sec -> d
edt -> sec
rev -> edt
main -> rev
feat -> rev
H -> feat
:::

Thats why making a branch in git is instant, it never copies your files, it just writes one hash into a new file.

## Switching and committing

Lets switch to it: `git switch feature`. All this does is rewrite `HEAD`:

`cat .git/HEAD`
```
ref: refs/heads/feature
```
<br>

Now `HEAD` points to `feature` instead of `main`. 

Now lets make a commit here (I add a `feature.py` file and commit it). Since `HEAD` points to `feature`, git moves the `feature` pointer forward to the new commit, and `main` stays exactly where it was:

:::graph
canvas 620 260
head H 510 48 80 HEAD
branch main 340 105 90 main
branch feat 510 105 90 feature
commit edt 170 210 110 edit|7696
commit rev 340 210 110 revert|aade2
commitnew fep 510 210 110 feature.py|e67b (new)
label d 74 210 20 ...
edt -> d
rev -> edt
fep -> rev
main -> rev
feat -> fep
H -> feat
:::

The history split. `main` is still on `aade2`, `feature` moved ahead to the new commit, and because the new commit's parent is `aade2`, both branches still share all the old history behind them.

So branching isnt some heavy copy of your project.
Its just a pointer to a pointer.

# Merging

Now that `feature` has its own work, lets bring it back into `main` with `git merge`.

For a merge to be interesting, the two branches need to have gone their own way first. So lets say `main` also moved on, I switched to it and added a `README.md`. Now both branches have a commit the other doesnt, but they both grew out of the same `aade2` commit:

```
* b1cda  add README.md       (main)
| * e67b  add feature.py      (feature)
|/
* aade2  Revert "edit world.py"
* ...
```
<br>

Now I merge: `git switch main` and then `git merge feature`.

Git looks at where the two branches split (`aade2`) and combines the changes from both sides into one new commit. The interesting bit is that commit, remember how a commit stores the hash of its <b>parent</b>? A merge commit is the exact same thing, it just has <b>two</b> parents, one for each branch it joined:

:::graph
canvas 620 340
label d 44 160 20 ...
commit anc 140 160 110 aade2|revert
commit mc 330 90 120 b1cda|README
commit fc 330 240 120 e67b|feature.py
commitnew mg 515 160 110 8d47|merge
head H 515 45 80 HEAD
branch main 515 97 90 main
branch feat 330 310 90 feature
anc -> d
mc -> anc
fc -> anc
mg -> mc
mg -> fc
main -> mg
H -> main
feat -> fc
:::

You can see it in the merge commit itself:

`git cat-file -p HEAD`
```
tree 7eaa0246d8a346a9302cc7893d848afa2221127e
parent b1cdaf81e98b7c6d1220394222efea53cfe58157
parent e67b9dcb3bfaa4b9c370e1deef04e07e7bfc18b1
author Pranjal Kumar <kpranjal219@gmail.com> ...
committer Pranjal Kumar <kpranjal219@gmail.com> ...

Merge branch 'feature'
```
<br>

Two `parent` lines, thats how a merge works. The merge also only created two new objects, the merge commit and one new tree holding both files, the blobs for `README.md` and `feature.py` already existed.


<br>

Thanks a lot for reading all the way through :)
Hope the `.git` folder feels less like a black box now, and more like files pointing at each other.

# References

- [Git from the Bottom Up](https://jwiegley.github.io/git-from-the-bottom-up/)
- [Git Internals by John Britton of GitHub - CS50 Tech Talk](https://www.youtube.com/watch?v=lG90LZotrpo)
- [The Biggest Misconception About Git](https://medium.com/@gohberg/the-biggest-misconception-about-git-b2f87d97ed52)
- [How Git Internally Works](https://octobot.medium.com/how-git-internally-works-1f0932067bee)
- [How GIT works under the HOOD?](https://youtu.be/RxHJdapz2p0)

<p style="font-size:12px;color:#777;">Note: the diagrams are LLM-generated, but every id and the structure are mine, from running it all</p>