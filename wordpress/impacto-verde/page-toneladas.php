<?php get_header( null, array( 'pagina' => 'toneladas' ) ); ?>
<main id="contenido">
<section class="portada-pagina">
  <div class="contenedor">
    <p class="migas"><a href="<?php echo esc_url( iv_url( 'index' ) ); ?>">Inicio</a> / Toneladas aprovechadas</p>
    <h1>Toneladas aprovechadas</h1>
    <p>Cuánto material recuperamos cada mes. Lo que se separa bien, se aprovecha.</p>
  </div>
  <svg class="ola" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="o1" d="M0,52 C180,12 360,92 600,56 C840,20 1040,82 1240,44 C1330,28 1390,36 1440,46 L1440,100 L0,100 Z"/><path class="o2" d="M0,70 C220,34 420,100 700,66 C960,36 1200,92 1440,58 L1440,100 L0,100 Z"/></svg>
</section>
<section class="seccion">
  <div class="contenedor">
    <div id="t-vacio"></div>
    <div id="t-contenido">
      <div class="totales" id="t-kpis"></div>

      <div class="grafica reveal">
        <div class="grafica__cab"><h2>Cómo hemos crecido</h2></div>
        <p class="grafica__sub">Toneladas aprovechadas cada mes, desde enero de 2025.</p>
        <div id="t-linea"></div>
        <p class="grafica__nota" id="t-linea-nota"></p>
      </div>

      <div class="grafica reveal">
        <div class="grafica__cab">
          <h2>Toneladas aprovechadas por mes</h2>
          <div><label for="sel-anio" class="solo-lectores">Año</label><select id="sel-anio"></select></div>
        </div>
        <div id="t-barras"></div>
        <p class="grafica__nota" id="t-anio-nota"></p>
      </div>

      <div class="grafica reveal" id="t-mat" hidden>
        <div class="grafica__cab">
          <h2>¿Qué materiales recuperamos?</h2>
          <div><label for="sel-periodo" class="solo-lectores">Periodo</label><select id="sel-periodo"></select></div>
        </div>
        <p class="grafica__sub" id="t-rank-sub"></p>
        <div id="t-rank"></div>
        <button type="button" class="btn btn--borde btn--chico" id="t-rank-mas" hidden></button>
      </div>

      <div class="grafica reveal" id="t-evo" hidden>
        <div class="grafica__cab">
          <h2>Mes a mes, material por material</h2>
          <div><label for="sel-material" class="solo-lectores">Material</label><select id="sel-material"></select></div>
        </div>
        <p class="grafica__sub" id="t-evo-sub"></p>
        <div id="t-evo-barras"></div>
      </div>

      <details class="tarjeta tarjeta--plana" style="margin-top:1.4rem">
        <summary style="cursor:pointer;font:800 1rem var(--f-titulo);min-height:44px;display:flex;align-items:center">Ver los datos en tabla</summary>
        <h3 class="h3" style="margin:1rem 0 .6rem">Toneladas aprovechadas por mes</h3>
        <div class="tabla-caja" style="box-shadow:none">
          <table id="t-tabla"><caption class="solo-lectores">Toneladas aprovechadas por mes</caption><thead><tr><th scope="col">Mes</th><th scope="col" class="num">Aprovechadas (t)</th></tr></thead><tbody></tbody><tfoot></tfoot></table>
        </div>
        <div id="t-tabla-mat-caja" hidden>
          <h3 class="h3" style="margin:1.4rem 0 .6rem">Kilos por material y mes</h3>
          <div class="tabla-caja tabla-caja--ancha" style="box-shadow:none">
            <table id="t-tabla-mat"><caption class="solo-lectores">Kilos recuperados por material y por mes</caption><thead></thead><tbody></tbody><tfoot></tfoot></table>
          </div>
        </div>
      </details>
    </div>
  </div>
</section>

</main>
<?php get_footer(); ?>
