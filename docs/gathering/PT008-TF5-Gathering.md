# An executable certificate for five lonely runners

**The fastest pair, eight exceptions, and integer certificates**  
PT008 · Time Forge · Gathering · v2.1

## Abstract

Consider four positive integer speeds relative to a stationary runner on the unit circle. For primitive, distinct speeds \(w_1<w_2<w_3<w_4\), we give a computer-assisted classification of the inputs for which the prescribed grid \(a/(w_3+w_4)\) contains a safe time at threshold \(1/5\). There are exactly eight exceptions, each with an explicit certificate on another pair-sum grid. For any four positive integer speeds, including repeated speeds, a single algorithm returns a rational safe time with a certificate verifiable by integer arithmetic. Its worst-case bound is fewer than \(12\max(w)\) numerator tests, linear in the largest speed after normalization.

## 1. Setting

Write \(\|x\|=\min_{k\in\mathbb Z}|x-k|\). A time \(t\) is **safe** for \(v=(v_1,v_2,v_3,v_4)\) when \(\|v_i t\|\ge1/5\) for every \(i\). For \(t=p/q\) with \(0<p<q\), this is equivalent to
\[
r_i=(pv_i)\bmod q,\qquad 5\min(r_i,q-r_i)\ge q\quad(1\le i\le4).
\tag{1}
\]
Residues lie in \([0,q-1]\). Equality is allowed.

Existence at threshold \(1/5\) is classical [1, 2]. The general pair-sum characterization of maxima also appears in [3, Proposition 2.1]. Our classification prescribes the pair in advance and determines its full exceptional set.

## 2. The fastest-pair classification

**Theorem 1.** Suppose \(0<w_1<w_2<w_3<w_4\) are integers and \(\gcd(w_1,w_2,w_3,w_4)=1\). Put \(D=w_3+w_4\). The grid \(a/D\), \(1\le a<D\), contains a safe time if and only if \(w\) is absent from Table 1. Each row in Table 1 has the indicated safe time on a different pair-sum grid.

| Primitive speeds \(w\) | Failed \(D\) | Alternate pair \((i,j)\) | Time with denominator \(w_i+w_j\) | Residues |
|---|---:|---|---:|---|
| \((1,2,3,4)\) | 7 | \((2,3)\) | \(1/5\) | \((1,2,3,4)\) |
| \((1,2,3,8)\) | 11 | \((2,3)\) | \(1/5\) | \((1,2,3,3)\) |
| \((1,3,4,7)\) | 11 | \((2,4)\) | \(2/10\) | \((2,6,8,4)\) |
| \((1,4,5,6)\) | 11 | \((2,3)\) | \(4/9\) | \((4,7,2,6)\) |
| \((2,3,5,6)\) | 11 | \((2,3)\) | \(1/8\) | \((2,3,5,6)\) |
| \((2,4,5,6)\) | 11 | \((2,4)\) | \(1/10\) | \((2,4,5,6)\) |
| \((1,3,4,9)\) | 13 | \((2,4)\) | \(5/12\) | \((5,3,8,9)\) |
| \((2,5,6,7)\) | 13 | \((2,4)\) | \(3/12\) | \((6,3,6,9)\) |

*Table 1. The eight exceptions and their alternate certificates. Denominators retain their pair-sum form.*

### 2.1. Mirror reduction and short relations

The proof uses the published Selberg–Vaaler bounds [4], the lattice and arc arguments below, and the finite checks reproduced in Appendix B. The classical existence theorem [1, 2] enters in Section 3.

Let \(y=(w_1,w_2,w_3)/D\). Then \(0<y_1<y_2<y_3<1/2\). On the grid \(a/D\), the last two phases are negatives modulo one because \(w_3+w_4=D\). Thus safety is equivalent to
\[
ay\bmod 1\in C=[1/5,4/5]^3.
\tag{2}
\]
The lattice \(\Lambda=\{h\in\mathbb Z^3:h\cdot y\in\mathbb Z\}\) is the kernel of \(h\mapsto h\cdot(w_1,w_2,w_3)\bmod D\). Primitivity and \(w_4=D-w_3\) imply surjectivity, so \([\mathbb Z^3:\Lambda]=D\). Write \(P_H=\Lambda\cap[-H,H]^3\).

Use the Selberg–Vaaler trigonometric bounds \(S_H^-\le\mathbf1_{[1/5,4/5]}\le S_H^+\) [4]. At the endpoints the lower and upper inequalities follow by continuity from the exterior and interior, respectively. Define
\[
F_H(x)=\prod_{j=1}^3 S_H^+(x_j)-
\sum_{i=1}^3\big(S_H^+(x_i)-S_H^-(x_i)\big)\prod_{j\ne i}S_H^+(x_j).
\tag{3}
\]
The difference between the product of the nonnegative upper bounds and the product of the three indicators telescopes into three terms. The \(i\)-th term is bounded above by the \(i\)-th summand in (3), because \(S_H^+-\mathbf1_{[1/5,4/5]}\le S_H^+-S_H^-\). Hence \(F_H\le \mathbf1_C\).

Write the real, even Fourier coefficients of \(S_H^\pm\) as \(A_H(k)\pm E_H(k)\). At \(k=0\) they use \(A_H(0)=3/5\) and \(E_H(0)=1/(H+1)\). For \(1\le k\le H\), set \(u=k/(H+1)\). The formulas are
\[
A_H(k)=-\frac{(\pi u(1-u)\cot(\pi u)+u)\sin(2\pi k/5)}{\pi k},
\qquad E_H(k)=\frac{(1-u)\cos(2\pi k/5)}{H+1}.
\]
The coefficients vanish for \(|k|>H\). The coefficients of \(F_H\) are obtained from (3) by products of these one-dimensional coefficients. Orthogonality on the grid gives
\[
\frac1D\sum_{a=0}^{D-1} F_H(ay)=\sum_{h\in P_H}\widehat F_H(h).
\tag{4}
\]
A positive sum gives a grid point in \(C\).

If \(P_H\) has rank three, the determinant of three independent members is a nonzero multiple of \(D\). Its absolute value is at most \(4H^3\). Indeed, the maximum absolute determinant over entries in \([-H,H]\) is attained at a vertex matrix by multilinearity. After scaling by \(H\), subtracting the first row from the other two shows divisibility by \(4\). Hadamard's bound \(3^{3/2}<8\) for the scaled determinant gives \(4H^3\). The cutoffs at \(H=8\) and \(12\) are \(2048\) and \(6912\).

### 2.2. Rank-two enumeration and the arc test

If \(P_H\) has rank two, let \(\Pi\) be its span, \(S=\Pi\cap\mathbb Z^3\), and \(L=\Pi\cap\Lambda\). The primitive integer normal \(n\) is the cross product of two independent short vectors divided by the gcd of its coordinates. The quotient \(S/L\) injects into the cyclic group \(\mathbb Z^3/\Lambda\). A basis \(b_1,b_2\) of \(S\) has cross product \(\pm n\), since it extends by a vector with \(n\cdot b_3=1\) to a basis of \(\mathbb Z^3\). Thus a basis of \(L\) has cross product \(\pm fn\), where \(f=[S:L]\). The two independent short vectors have cross product an integer multiple of \(fn\) with each coordinate bounded in absolute value by \(2H^2\). It follows that
\[
f\le\left\lfloor2H^2/\|n\|_\infty\right\rfloor.
\tag{5}
\]

In \((\mathbb R/\mathbb Z)^3\) the group \(L^\perp\) consists of points annihilated by the relations in \(L\). Its identity component is the circle \(s\mapsto sn\) and its \(f\) components correspond to the characters of \(S/L\). The orbit generated by \(y\) is \(\Lambda^\perp\). Restriction from the characters of \(\mathbb Z^3/\Lambda\) onto the characters of its subgroup \(S/L\) is surjective, as every character of a subgroup of a finite cyclic group extends to the full group. Each component thus contains \(D/f\) orbit points spaced by \(f/D\) in the primitive circle parameter \(s\). Any arc of length \(\ell\) in \(C\) on one of the components suffices when
\[
D\ell>f.
\tag{6}
\]

The enumeration generates every primitive normal from the relevant short vectors. It obtains a saturated basis of \(S\) by integer column operations and generates the Hermite normal forms with columns \((p,0),(r,q)\), where \(p,q\ge1,\ 0\le r<p\), and \(pq\) is within (5). The test \(\gcd(p,q,r)=1\) enforces the cyclic quotient by Smith normal form. A vector with \(S\)-basis coordinates \((u,v)\) belongs to this lattice exactly when \(q\mid v\) and \(p\mid u-r(v/q)\). Testing all box vectors recovers \(P_H\).

To test (6), the programs solve the two congruences from the basis rows \(a,b\) of \(L\). If \(n_1\ne0\), set \(x_1=\phi\in(1/5,4/5)\). Solve
\[
\begin{pmatrix}a_2&a_3\\ b_2&b_3\end{pmatrix}\binom{x_2}{x_3}
\equiv -\binom{a_1}{b_1}\phi\pmod{\mathbb Z^2}.
\]
The determinant is nonzero. Varying both integer offsets modulo its absolute value covers all branches, since the inverse has denominators dividing that value. A safe \(\phi\)-interval of length \(l\) gives an arc of length \(l/|n_1|\). If \(n_1=0\), the first coordinate is constant on each component. Integer row operations give relations \(kx_1=0\bmod1\), \(k>0\), and \(c_1x_1+\nu(n_3x_2-n_2x_3)=0\bmod1\), \(\nu>0\). For each \(x_1=j/k\) in the open safe interval, the second congruence has \(\nu\) offsets modulo one. A Bézout solution gives a base point for each offset, with direction \((n_2,n_3)\) over \(0\le s<1\).

In each branch, split at the exact rational times where a varying coordinate meets \(j\pm1/5\), \(j\in\mathbb Z\). Midpoint tests decide the open cells, whose closures remain in the **closed** box \(C\) when the test succeeds. Adjacent safe cells may therefore be joined. The program tests (6) with the relevant modulus cutoff in place of \(D\).

For lattices or patterns retained by this sufficient test, feasibility in \(0<y_1<y_2<y_3<1/2\) is checked rationally. For two independent relation rows, enumerate the integer right-hand sides with absolute values at most the sums of the absolute row entries. Solve the two equalities and intersect the resulting line with the four strict linear inequalities. For a retained pattern one may use the lattice generated by the pattern, since its relations are necessary. For a retained degree-twelve lattice one uses its own basis.

### 2.3. Cases outside the finite modulus range

Assume \(D>6912\).

- **Rank zero at \(H=8\).** The constant coefficient in (4) is \((32/45)^2(2/45)=2048/91125>0\).
- **Rank two at \(H=8\).** Equation (4) depends only on membership in \(P_8\). The enumeration gives 1,284,700 patterns, of which 21,307 have nonpositive sum. For 20,872 of these, (6) with cutoff \(2048\) succeeds for all corresponding lattices. The exact feasibility check on the other 435 patterns leaves precisely the three rows in Table 2.
- **Rank one at \(H=8\).** The relation line lattice has a generator \(g\in[-8,8]^3\), up to sign. It may be a multiple of the primitive integer direction. \(P_8\) consists of its box-truncated multiples. The finite sign test over all 2,456 possible nonzero generators up to sign leaves 43 with nonpositive sum. Three are coordinate unit vectors, impossible because \(0<y_i<1/2\). If \(P_{12}\) has rank one, the line and generator are unchanged, and all other 40 generators have positive sum at \(H=12\). If \(P_{12}\) has rank two, its normal comes from \(g\) and a second vector in the degree-twelve box. Enumerate (5) with \(H=12\), retaining lattices that contain a degree-eight bad generator, are collinear in the degree-eight box, and have rank two in the degree-twelve box. These conditions include every possible lattice in this case. The enumeration visits 23,665 normals. Among 32,880 relevant lattices, the arc test with cutoff \(6912\) treats 32,376. All remaining 504 lattices are infeasible in the strict ordering region.
- **Rank three at either degree.** The determinant bound contradicts \(D>6912\).

| Feasible family at rank two in the degree-eight box | Safe numerator |
|---|---|
| \(y_1=1/5,\ y_2=2/5\) | \(1\) |
| \(y_1=1/5,\ y_3=2/5\) | \(1\) |
| \(y_2=1/5,\ y_3=2/5\) | An integer \(a\in[1/(5y_1),4/(5y_1)]\) with \(5\nmid a\) |

*Table 2. Residual families in the strict ordering region.*

In the third row the interval has length \(3/(5y_1)>3\), so it contains an integer that is not a multiple of \(5\). Its first phase lies in \([1/5,4/5]\) and the other two phases are nonzero fifths. Reducing \(a\) modulo \(D\) preserves all phases. All cases above the finite cutoff therefore admit a safe numerator.

### 2.4. Finite moduli and recovery of the eight tuples

For \(3\le D\le6912\), enumerate representatives \((g,r_2,r_3)\) with \(g\mid D,\ g<D,\ 1\le r_2\le r_3\le\lfloor D/2\rfloor\). This covers the required triples up to coordinate signs, permutations and common multiplication by a unit modulo \(D\). Indeed, for a chosen coordinate \(r\ne0\) with \(g=\gcd(r,D)\), the inverse of \(r/g\) modulo \(D/g\) lifts to a unit modulo \(D\). To choose the lift, use the Chinese remainder theorem to require it to be nonzero at primes dividing \(D\) that do not divide \(D/g\). Multiplication by the unit sends \(r\) to \(g\). Sign changes fold the other coordinates, and they can then be put in order. These transformations preserve grid solvability. Duplicate representatives are allowed. Values \(D<3\) cannot arise.

For each representative, filter \(a=1,\ldots,D-1\) using the three integer residue tests at threshold \(1/5\), successively for \(g,r_2,r_3\). Record failure exactly when the last list is empty. To reconstruct the equally failing ordered speeds, apply every unit modulo \(D\) to the three coordinates, fold the residues, and sort. Keep distinct positive values \(w_1<w_2<w_3<D/2\) with \(\gcd(w_1,w_2,w_3,D)=1\), then set \(w_4=D-w_3\). Every actual failing tuple admits an enumerated representative and is recovered by this inverse map. Every tuple reconstructed in this way inherits failure.

| Moduli | Representatives tested | Failing representative records | Primitive ordered tuples recovered |
|---|---:|---:|---:|
| \(3\)–\(2048\) | 2,670,234,266 | 2,926 | 8 |
| \(2049\)–\(6912\) | 116,670,691,868 | 6,956 | 0 |

The recovery gives exactly Table 1. Direct integer checks on the eight small failed grids and the eight alternate witnesses also verify these rows. Appendix B gives the replay commands. This completes the computer-assisted proof. \(\square\)

## 3. A single integer entry point

**Theorem 2.** Given any four positive integer speeds \(v_i\), define \(g=\gcd(v_1,\ldots,v_4)\) and let \(w\) be the sorted distinct values of \(v_i/g\). The following algorithm returns a rational safe time and uses fewer than \(12\max(w)\) numerator tests.

~~~text
CERTIFY(v)
    require exactly four positive integers
    g = gcd(v)
    w = sorted distinct values of v_i / g
    k = length(w)
    if k == 1
        return CERTIFICATE(v, p = 1, q = 2*g)
    for j = k, k-1, ..., 2
        for i = j-1, j-2, ..., 1
            D = w_i + w_j
            for a = 1, 2, ..., D-1
                if 5*min((a*x) mod D, (-a*x) mod D) >= D for every x in w
                    return CERTIFICATE(v, p = a, q = g*D)
    unreachable
~~~

The certificate records \(v\) in its input order and the integers \(p,q\). It may also report the four residues and the pair. A verifier supplied with the original input compares the recorded tuple with it, checks \(0<p<q\), recomputes (1) for all four entries, and compares any reported residues with the recomputed values. Pair provenance, if required, can be checked by independently normalizing \(v\) and testing \(q=g(w_i+w_j)\) on the unreduced certificate.

**Proof.** When \(k=1\) the normalized speed is \(1\), and all phases at the returned time are \(1/2\). For \(k\ge2\), let \(f(t)=\min_{x\in w}\|xt\|\). The classical existence theorem ensures that \(f\) attains at least \(1/5\). When there are repetitions, apply it by adjoining distinct positive speeds to \(w\) until it has four members. Take a global maximum on the circle. If its value is below \(1/2\), the active distance functions are affine near that point because their values lie strictly between \(0\) and \(1/2\). Their slopes include both signs. Otherwise a sufficiently small perturbation in the ascending direction raises all active terms, and the finitely many inactive terms remain above the old minimum. Consequently two active phases are \(\rho\) and \(1-\rho\), so the time is on their pair-sum grid. At maximum \(1/2\), any pair has phase sum \(1\). In either case, periodicity and the positive distance give a grid numerator \(1\le a<D\). Some tested candidate therefore succeeds.

Scaling by \(p=a,\ q=gD\) preserves \(v_i p/q=(v_i/g)a/D\), proving (1) on the original input. Each pair contributes at most \(D-1<2\max(w)\) tests, and there are at most six pairs. This gives the bound. The direct \(k=1\) case also meets it. A numerator test consists of at most four integer residue tests. \(\square\)

The sequential scan can require linearly many numerator tests in the largest normalized speed. For \(w=(1,2,3,M)\), \(M\ge12\), the first denominator is \(D=M+3\). All \(a<\lceil D/5\rceil\) fail at speed \(1\). At \(a=\lceil D/5\rceil\), the ratio \(a/D\) lies in \([1/5,4/15)\), which makes the first three phases safe. The fourth phase is the negative of the third modulo one. The scan therefore uses exactly \(\lceil(M+3)/5\rceil\) tests on this family, exponential in the bit length of \(M\).

For \(v=(1,2,3,4)\) the integer entry point returns \(1/5\), at equality. For \(v=(7,14,21,28)\) it returns \(1/35\), again with minimum distance \(1/5\). For distinct speeds, Theorem 1 also permits an eight-row switch table followed, on inputs outside the table, by a scan of the fastest grid alone.

## 4. Supplementary remark on conditional Fourier readout

**Conditional remark.** Let \(q\ge2\), \(u\in\mathbb Z^m\), and \(C\subseteq(\mathbb R/\mathbb Z)^m\). Let \(F(x)=\sum_h c_h e^{2\pi i h\cdot x}\) be a finite real trigonometric polynomial with \(F\le\mathbf1_C\) and \(F(0)\le0\). Suppose a certified number \(b>0\) satisfies
\[
b\le\beta=\frac1q\sum_{a=0}^{q-1}F(au/q).
\]
Fix \(0\le\eta\le b/10\). Suppose each half-interval sum can be enclosed in a real interval of radius at most \(\eta\). Start with \([0,q)\), split the current integer interval into halves whose lengths differ by at most one, and keep the half with the larger certified lower endpoint. This procedure uses at most \(\lceil\log_2 q\rceil\) interval splits and returns \(a\in\{1,\ldots,q-1\}\) with \(au/q\bmod1\in C\).

**Proof.** Write \(e(x)=e^{2\pi i x}\), and group the Fourier coefficients by residue \(r=h\cdot u\bmod q\). The sum on \([L,R)\) is
\[
\sum_{r=0}^{q-1}\left(\sum_{h:\ h\cdot u\equiv r\bmod q} c_h\right)K(L,R;r),
\qquad
K(L,R;r)=
\begin{cases}
R-L,&r=0,\\
\big(e(Rr/q)-e(Lr/q)\big)/\big(e(r/q)-1\big),&r\ne0.
\end{cases}
\tag{7}
\]
This is the finite geometric-series identity. One can take the real part if the terms are evaluated using complex enclosures.

Let \(S_j\) be the true sum on the interval retained after \(j\) splits. If the selected child has sum \(A\) and the other has sum \(B\), comparing the lower endpoints gives \(A\ge B-2\eta\). Therefore \(S_{j+1}\ge S_j/2-\eta\), and hence
\[
S_j\ge\frac{q\beta}{2^j}-2\eta(1-2^{-j}).
\tag{8}
\]
For \(j\le\lceil\log_2 q\rceil\), the first term is greater than \(\beta/2\). Thus \(S_j>3b/10\) and each selected lower endpoint is greater than \(b/10\). At the stated depth the interval is a singleton. Then \(F(au/q)>0\), so \(au/q\bmod1\in C\), and \(F(0)\le0\) excludes \(a=0\). \(\square\)

Once the coefficients have been grouped, (7) uses one term per represented residue per sum. The split bound excludes the work of constructing \(F\), certifying \(b\), and attaining the enclosure radius. The unconditional bound for the integer entry point is the numerator-test bound in Section 3. If a closed box has only boundary points of the grid as safe points, a continuous minorant is nonpositive at each such point by continuity from outside the box. The mean of the minorant is then nonpositive. For example, \(w=(1,2,3,4)\) on the grid of denominator \(5\) gives safe times only at equality. The integer entry point handles these cases, and (1) applies to all proposed readouts.

## Appendix A. Reproducing the certificate and erratum runs

Use **PT008-TF5-CERT-PACK.zip**, SHA-256

~~~text
d11a0fca6cf45ba3fa4c0a3b2998f3cd1196cab2cb0c494be6dbd8e1d80085a0
~~~

From the extracted package root, with Python 3, GCC and GNU sha256sum available, run

~~~sh
sh code/run_all.sh
~~~

Both the reference run and the manuscript replay gave the following results. Check the explicit result lines as well as command completion.

| Check | Result |
|---|---|
| File manifest | SHA OK |
| Independent Hesper verifier | HESPER-VERIFY ok 10015 fail 0 |
| Full multiset table | 344,291,325 nondecreasing inputs with \(1\le v_1\le\cdots\le v_4\le300\), zero failures, both output segments MATCH |
| S67 rational-arc runs | Residual counts 504, 204, 333. All output comparisons and rational feasibility rechecks MATCH |
| S65 rational-arc run | Residual count 435. Output and rational feasibility recheck MATCH |

The multiset total is \(\binom{303}{4}\). It includes repetitions and nonprimitive inputs. The full multiset run and the 10,015 individually checked certificate records are separate checks. The verifier checks the numerator range and recomputes (1) on the original speeds recorded in each certificate. When residues are listed, it checks that they equal \(pv_i\bmod q\) for those speeds. For comparison against a separately supplied input, Section 3 specifies an additional check that the two speed tuples agree.

The erratum uses the same threshold \(1/N\) for splitting and testing each safe arc. The five-runner proof uses the 504 and 435 counts. The 204 and 333 counts belong to separate six-runner calculations. The pack includes interval checks on listed six-runner objects, including 2,376 rank-one entries, 25 selected planes, and 27 selected nonsaturated classes. Those tables do not enter Theorem 1.

## Appendix B. Reproducing the classification calculations

### B.1. Finite modulus enumeration and inverse map

The two supplementary archives provide the class enumerators, reference outputs and inverse map independently of the certificate run in Appendix A.

| Archive | SHA-256 |
|---|---|
| PT008-TF-S65-OPUS-MIRROR.zip | d23f6d4599b50d270f8e4c4ba39443449b7a5c01865cb7625663a1247375e217 |
| PT008-TF-S67-OPUS-TOWER.zip | 0c382459788f3af608473623bbe0d9d9fb8c8e8295fa6c43a367f1baf56bd5c2 |

Extract the archives into sibling directories named **S65** and **S67**, with their code and out directories immediately below. From their common parent, regenerate the representative lists and remap the failures.

~~~sh
set -eu
gcc -O2 S65/code/s65_b3table.c -o S65/b3table
for part in 0 1; do
    S65/b3table 3 2048 "$part" 2 > "S65/b3table_2048_$part.txt"
    cmp "S65/b3table_2048_$part.txt" "S65/out/b3table_2048_$part.txt"
done
(cd S67 && sh code/run_long.sh)
for archived in S67/out/b3t_*.txt; do
    cmp "$archived" "S67/out_long_check/$(basename "$archived")"
done
python3 -I -S -B S67/code/s65_b3map.py \
    S65/b3table_2048_*.txt S67/out_long_check/b3t_*.txt
~~~

The manuscript replay regenerated all 16 shards and matched the reference files byte for byte. The inverse map reads 9,882 failing representative records and returns exactly the eight primitive tuples in Table 1. The failed denominators \(7,11,13\) and the alternate witnesses can also be checked directly with (1).

### B.2. Exact arcs and rational Fourier signs

The geometric calculations are replayed by running **sh code/run_long_erratum.sh** from the certificate pack root. It builds the corrected rank-two enumerators, then checks the retained patterns by rational feasibility. The archived S65 filter uses a floating-point coefficient table. The audit below independently certifies its sign decisions and checks equality of frequency sets on hash matches. It also certifies the two rank-one sign tests.

The audit encloses \(\pi\) using 32 alternating terms in each arctangent of Machin's formula. It evaluates reduced rational angles with 25 sine or cosine terms, bounds the Taylor tail by the first omitted term, and adds the change caused by the enclosure of \(\pi\) using the Lipschitz bound \(1\). It rounds coefficients outward onto the grid \(10^{-14}\mathbb Z\) and sums integer endpoints exactly. Both rank-one signs and the degree-eight rank-two signs exclude zero. The smallest certified lower bound among the 40 degree-twelve rank-one sums is \(0.0119301144917\).

Save the following block as **tf5_sign_audit.py**, then run **python3 -I -S -B tf5_sign_audit.py PATH-TO-PT008-TF5-CERT-PACK**. The script uses a temporary directory and checks that the residual rank-two output agrees with the archived result after omitting the displayed Fourier midpoint.

~~~python
from fractions import Fraction as Q
from itertools import product
from pathlib import Path
import subprocess
import sys
import tempfile

PACK = Path(sys.argv[1]).resolve()
SCALE = 10**14
def atan_bounds(n):
    s = sum((Q((-1)**k, (2*k+1)*n**(2*k+1)) for k in range(32)), Q(0))
    return s, s + Q(1, 65*n**65)

a, b = atan_bounds(5)
c, d = atan_bounds(239)
pi_lo, pi_hi = 16*a-4*d, 16*b-4*c
pi_mid = (pi_lo+pi_hi)/2

def add(a,b):
    return a[0]+b[0], a[1]+b[1]

def mul(a,b):
    v = tuple(x*y for x,y in product(a,b))
    return min(v), max(v)

def scalar(a):
    return a,a

def div(a,b):
    assert b[0]*b[1] > 0
    return mul(a, (1/b[1],1/b[0]))

def sincos(theta, sine):
    theta -= (theta+Q(1,2))//1
    x = 2*theta*pi_mid
    first = int(sine)
    term = x if sine else Q(1)
    total = term
    for k in range(1, 25):
        j = 2*k+first
        term = -term*x*x/(j*(j-1))
        total += term
    n = 50+first
    tail = abs(term*x*x/((n-1)*n)) + abs(theta)*(pi_hi-pi_lo)
    return scalar(total) if not tail else (total-tail,total+tail)

def outward(x):
    a,b = x
    return a*SCALE//1, -((-b*SCALE)//1)

def coord_coeffs(H):
    tab = {}
    for k in range(H+1):
        if k == 0:
            tab[k]=(scalar(Q(3,5)),scalar(Q(1,H+1)))
            continue
        u = Q(k,H+1)
        sin_u, cos_u = sincos(u/2,True), sincos(u/2,False)
        cot_u = div(cos_u,sin_u)
        one_d = add(mul(scalar(u*(1-u)),cot_u),div(scalar(u),(pi_lo,pi_hi)))
        one_d = mul(scalar(-Q(1,k)),mul(one_d,sincos(Q(k,5),True)))
        error = mul(scalar((1-u)/(H+1)),sincos(Q(k,5),False))
        tab[k] = one_d,error
    return tab

# These forms use the common one-dimensional central term and error term.
# Round the 1-D enclosure outwards before multiplication to keep fractions small.
def box(H):
    tab = coord_coeffs(H)
    tab = {k:tuple(tuple(Q(v,SCALE) for v in outward(t)) for t in e) for k,e in tab.items()}
    plus = {k:add(*e) for k,e in tab.items()}
    values = {}
    for h in product(range(H+1),repeat=3):
        # BMV = product plus - 2 sum_i (error_i * prod_{j != i} plus_j).
        value=mul(plus[h[0]],mul(plus[h[1]],plus[h[2]]))
        for i in range(3):
            j,k = (j for j in range(3) if j!=i)
            value=add(value,mul(scalar(-2),mul(tab[h[i]][1],mul(plus[h[j]],plus[h[k]]))))
        values[h]=outward(value)
    return values

def rank1(g,H,data):
    m=max(map(abs,g))
    abs_g=tuple(map(abs,g))
    pairs=[data[tuple(k*x for x in abs_g)] for k in range(1,H//m+1)]
    a,b=data[(0,0,0)]
    return a+2*sum(x for x,y in pairs),b+2*sum(y for x,y in pairs)

a=box(8)
b=box(12)
gens=[h for h in product(range(-8,9),repeat=3) if h>tuple(-x for x in h)]
stored={max(g,tuple(-x for x in g)) for g in (tuple(map(int,l.split())) for l in (PACK/'in/bad_rank1_cube.txt').read_text().splitlines())}
bad=set()
for g in gens:
    lower,upper=rank1(g,8,a)
    if lower<=0:
        assert upper<0, (g,lower,upper)
        bad.add(g)
assert bad==stored
rescued=[rank1(g,12,b)[0] for g in bad if sum(map(abs,g))!=1]
assert len(rescued)==40 and min(rescued)>0
print('Box8 rank-one',len(gens),'bad',len(bad),'unambiguous; Box12 lifts',len(rescued),'certified lower minimum',min(rescued)/SCALE)

def certify_rank2_source(source):
    def edit(before, after):
        nonlocal source
        assert source.count(before) == 1, before
        source = source.replace(before, after)
    edit('#include <stdio.h>', '#include <stdio.h>\n#include <assert.h>')
    edit('static double MH[17][17][17];',
         'static long long MH[17][17][17], MHi[17][17][17];')
    edit('    int a, b, c; double v;\n'
         '    while (fscanf(f, "%d %d %d %lf", &a, &b, &c, &v) == 4) '
         'MH[a + 8][b + 8][c + 8] = v;',
         '''    int a, b, c, terms = 0;
    long long v, hi;
    while (fscanf(f, "%d %d %d %lld %lld", &a, &b, &c, &v, &hi) == 5) {
        assert(v <= hi && v >= -1000000000000000LL && hi <= 1000000000000000LL);
        MH[a + 8][b + 8][c + 8] = v;
        MHi[a + 8][b + 8][c + 8] = hi;
        terms++;
    }
    assert(terms == NB);''')
    edit('    double M0 = MH[8][8][8];',
         '    long long M0 = MH[8][8][8], M0Hi = MHi[8][8][8];')
    edit('            double S = M0;', '            long long S = M0, SHi = M0Hi;')
    term = '                S += MH[PTS[idx[i]][0] + 8][PTS[idx[i]][1] + 8][PTS[idx[i]][2] + 8];'
    edit(term, term + '\n' + term.replace('S += MH', 'SHi += MHi'))
    edit('            int z;', '            assert(S > 0 || SHi < 0);\n            int z;')
    edit('            if (z == ns) { sH[z] = H; sS[z] = S;',
         '''            assert(ns < MAXP);
            if (z < ns) {
                for (int i = 0; i < n; i++) {
                    int current = pt[i] % q == 0 && mod(ps[i] - r * (pt[i] / q), p) == 0;
                    int cached = pt[i] % sq[z] == 0 &&
                        mod(ps[i] - sr[z] * (pt[i] / sq[z]), sp[z]) == 0;
                    assert(current == cached);
                }
            }
            if (z == ns) { sH[z] = H; sS[z] = (double)S / 1e14;''')
    return source

def structural_records(s):
    for line in s.splitlines():
        row = line.split()
        if row[0] == 'R':
            yield tuple(row[:11] + row[12:])
        else:
            assert row[0] == 'T'
            yield tuple(row)

with tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    coefficients = temp/'coefficients.txt'
    with coefficients.open('w') as f:
        for h in product(range(-8,9), repeat=3):
            print(*h, *a[tuple(map(abs,h))], file=f)
    source = (PACK/'code/s65_r2cube.c').read_text()
    (temp/'rank2.c').write_text(certify_rank2_source(source))
    binary = temp/'rank2'
    subprocess.run(['gcc', '-O2', '-fsanitize=undefined',
                    '-fno-sanitize-recover=all', '-I', str(PACK/'code'),
                    str(temp/'rank2.c'), '-o', str(binary), '-lm'], check=True)
    output = subprocess.check_output([str(binary), str(coefficients)], text=True)
    old = (PACK/'out/r2cube5_exact.txt').read_text()
    assert list(structural_records(output)) == list(structural_records(old))
    print(output.splitlines()[-1])
    print('Certified signs and residual structure MATCH')
~~~

## References

### Published work

1. T. W. Cusick and C. Pomerance, *View-obstruction problems, III*. Journal of Number Theory **19** (1984), 131–139. [DOI](https://doi.org/10.1016/0022-314X(84)90097-0)
2. W. Bienia, L. Goddyn, P. Gvozdjak, A. Sebő and M. Tarsi, *Flows, view obstructions, and the lonely runner*. Journal of Combinatorial Theory, Series B **72** (1998), 1–9. [DOI](https://doi.org/10.1006/jctb.1997.1770)
3. N. Kravitz, *Barely lonely runners and very lonely runners: a refined approach to the Lonely Runner Problem*. Combinatorial Theory **1** (2021), article 17. [DOI](https://doi.org/10.5070/C61055383)
4. J. D. Vaaler, *Some extremal functions in Fourier analysis*. Bulletin of the American Mathematical Society **12** (1985), 183–216. [DOI](https://doi.org/10.1090/S0273-0979-1985-15349-2)

### Preprint claims

- H. Yi, K. Gill and B. Bu, *Barely lonely runners: four to six speeds and short odd relations*, arXiv:2610.40694v2 (2026). The authors report classifications of primitive speed sets whose unrestricted maximum loneliness is below \(1/n\) for \(n=4,5,6\) moving speeds. This concerns a different statistic from the prescribed-grid feasibility problem above. The results reported in that preprint are not premises of our proofs. [arXiv](https://arxiv.org/abs/2610.40694v2)

The project questions TF-6, TF-7 and TF-N remain open.

R003a OPEN · TF OPEN
