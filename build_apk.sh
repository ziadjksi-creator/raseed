#!/bin/bash
# يبني غلاف الأندرويد. محتاج: aapt dalvik-exchange apksigner zipalign + android.jar (34) + مفتاح توقيع في KS
set -e; cd "$(dirname "$0")/android"; J=${ANDROID_JAR:?}; KS=${KS:?}; unset JAVA_TOOL_OPTIONS; rm -rf out gen; mkdir -p out/cls gen
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I $J -0 arsc -F out/u.apk
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $J -d out/cls $(find src gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/cls; (cd out; aapt add u.apk classes.dex >/dev/null; zipalign -f -p 4 u.apk a.apk)
apksigner sign --ks "$KS" --ks-pass file:"$KS.pass" --out ../docs/raseed.apk out/a.apk; apksigner verify --print-certs ../docs/raseed.apk | head -2; ls -la ../docs/raseed.apk
