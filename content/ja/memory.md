メモリと所有権
コンパイラが値の移動と借用した参照の使用範囲を検査します。

## 引数の型を選ぶ

| 型 | 用途 |
| --- | --- |
| `Ref<T>` | 読み取り用に借用する |
| `MutRef<T>` | 排他的に借用する |
| `Ptr<T>` | 安全性を明示的に管理する境界で生ポインタを扱う |

読み取り専用のメソッドでは共有参照を使います。同じ領域を書き換えるために借用する前に、競合する参照の使用を終えます。エラーが出た場合は借用の開始位置と最後の使用箇所を確認してください。

## 実例を読む

[参照のサンプル](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/references) で引数の型を、[アロケータのサンプル](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/allocators) でスコープに限定した割り当てを確認できます。
